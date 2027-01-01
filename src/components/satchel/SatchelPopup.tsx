import React from 'react';
import { Popup } from '../nav/Nav.tsx';

/** A pop-up inside the satchel (a medal close up, a creature's story): the shared Popup (nav/Nav.tsx: the X, a tap outside and Android's Back all close it). */
export const SatchelPopup: React.FC<{ title: React.ReactNode; label: string; onClose: () => void; className?: string; children: React.ReactNode }> = ({ title, label, onClose, className, children }) => (
  <Popup title={title} label={label} onClose={onClose} className={className}>
    {children}
  </Popup>
);
