#!/usr/bin/env python3
"""ART-W6: Real-ESRGAN (anime 6B) on this machine's own processor, no torch, $0: enlarges a small painting 4x.
  python3 reference/art/w6/up4x.py <anime6b.pth> <in> <out.png>
Weights: RealESRGAN_x4plus_anime_6B.pth from the Real-ESRGAN GitHub release (as tools/art/edges/defringe.py). Needs onnx and onnxruntime."""
import sys, zipfile, pickle, os
import numpy as np, onnx, onnxruntime as ort
from onnx import helper as h, numpy_helper as nh, TensorProto as T
from PIL import Image

def weights(p):
    z = zipfile.ZipFile(p); root = z.namelist()[0].split('/')[0]
    class U(pickle.Unpickler):
        def persistent_load(self, pid): return np.frombuffer(z.read(f'{root}/data/{pid[2]}'), pid[1])
        def find_class(self, m, n):
            if n == '_rebuild_tensor_v2': return lambda s, off, size, stride, *a: np.array(s[off:off + int(np.prod(size))]).reshape(size)
            if n.endswith('Storage'): return {'FloatStorage': np.float32, 'HalfStorage': np.float16}[n]
            if (m, n) == ('collections', 'OrderedDict'): return __import__('collections').OrderedDict
            raise pickle.UnpicklingError(f'{m}.{n} not allowed')
    d = U(z.open(f'{root}/data.pkl')).load(); return d.get('params_ema', d)

def build(w):
    N, I = [], [nh.from_array(np.float32(.2), 'k2'), nh.from_array(np.float32([1, 1, 2, 2]), 'x2')]; c = [0]
    def n(op, i, **a): c[0] += 1; o = f't{c[0]}'; N.append(h.make_node(op, i, [o], **a)); return o
    for k, v in w.items(): I.append(nh.from_array(np.ascontiguousarray(v, dtype=np.float32), k))
    conv = lambda x, k: n('Conv', [x, k + '.weight', k + '.bias'], pads=[1] * 4, kernel_shape=[3, 3])
    lr = lambda x: n('LeakyRelu', [x], alpha=.2)
    x = f = conv('in', 'conv_first')
    for b in range(1 + max(int(k.split('.')[1]) for k in w if k.startswith('body.'))):
        r0 = x
        for r in (1, 2, 3):
            fs = [x]
            for q in range(1, 6):
                y = conv(fs[0] if q == 1 else n('Concat', list(fs), axis=1), f'body.{b}.rdb{r}.conv{q}'); fs.append(lr(y) if q < 5 else y)
            x = n('Add', [x, n('Mul', [fs[5], 'k2'])])
        x = n('Add', [r0, n('Mul', [x, 'k2'])])
    x = n('Add', [f, conv(x, 'conv_body')])
    for u in ('conv_up1', 'conv_up2'): x = lr(conv(n('Resize', [x, '', 'x2'], mode='nearest', nearest_mode='floor', coordinate_transformation_mode='asymmetric'), u))
    x = conv(lr(conv(x, 'conv_hr')), 'conv_last'); N.append(h.make_node('Identity', [x], ['out']))
    g = h.make_graph(N, 'g', [h.make_tensor_value_info('in', T.FLOAT, [1, 3, None, None])], [h.make_tensor_value_info('out', T.FLOAT, [1, 3, None, None])], I)
    return h.make_model(g, opset_imports=[h.make_opsetid('', 13)], ir_version=8)

if __name__ == '__main__':
    s = ort.InferenceSession(build(weights(sys.argv[1])).SerializeToString(), providers=['CPUExecutionProvider'])
    a = np.asarray(Image.open(sys.argv[2]).convert('RGB'), np.float32).transpose(2, 0, 1)[None] / 255
    _, _, hh, ww = a.shape; out = np.zeros((3, hh * 4, ww * 4), np.float32); t, m = 192, 12
    for y in range(0, hh, t):
        for x in range(0, ww, t):
            y0, x0, y1, x1 = max(0, y - m), max(0, x - m), min(hh, y + t + m), min(ww, x + t + m)
            o = s.run(None, {'in': a[:, :, y0:y1, x0:x1]})[0][0]; ye, xe = min(hh, y + t), min(ww, x + t)
            out[:, y * 4:ye * 4, x * 4:xe * 4] = o[:, (y - y0) * 4:(ye - y0) * 4, (x - x0) * 4:(xe - x0) * 4]
    Image.fromarray((np.clip(out, 0, 1) * 255).astype('uint8').transpose(1, 2, 0)).save(sys.argv[3])
