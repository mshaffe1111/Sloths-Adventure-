"""Align a pose take to the base frame (gC-79) by scale + shift, judged on the part of the animal the pose edit should not move:
its rump, hind legs, tail and middle back (base x < 860). Silhouettes from key(); best IoU on a coarse-to-fine grid."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd


def warp(arr, s, tx, ty, shape):
    """arr (H,W[,C]) sampled so base pixel (x,y) takes pose pixel ((x - tx)/s, (y - ty)/s)"""
    H, W = shape
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    sx, sy = (xx - tx) / s, (yy - ty) / s
    if arr.ndim == 2:
        return nd.map_coordinates(arr, [sy, sx], order=1, cval=0)
    return np.dstack([nd.map_coordinates(arr[..., c], [sy, sx], order=1, cval=0) for c in range(arr.shape[2])])


def fit(base_a, pose_a, xmax=860, step=4):
    H, W = base_a.shape
    k = 4
    b = (base_a[::k, ::k] > 0.5); p = pose_a[::k, ::k].astype(np.float32)
    region = np.zeros_like(b); region[:, : xmax // k] = True
    best = (-1, 1, 0, 0)
    def score(s, tx, ty):
        w = warp(p, s, tx / k, ty / k, b.shape) > 0.5
        bb, ww = b & region, w & region
        return (bb & ww).sum() / max(1, (bb | ww).sum())
    for s in np.arange(0.88, 1.13, 0.02):
        for tx in range(-120, 121, 16):
            for ty in range(-120, 121, 16):
                v = score(s, tx, ty)
                if v > best[0]: best = (v, s, tx, ty)
    _, s0, tx0, ty0 = best
    for s in np.arange(s0 - 0.02, s0 + 0.021, 0.005):
        for tx in range(tx0 - 16, tx0 + 17, step):
            for ty in range(ty0 - 16, ty0 + 17, step):
                v = score(s, tx, ty)
                if v > best[0]: best = (v, s, tx, ty)
    return best
