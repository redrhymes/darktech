"use client";

import { useEffect, useState } from "react";

export function ProgressiveBlur() {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (typeof CSS !== "undefined") {
      setSupported(CSS.supports("backdrop-filter", "blur(1px)"));
    }
  }, []);

  if (!supported) {
    return null;
  }

  return (
    <div aria-hidden="true" className="progressive-blur">
      <div className="progressive-blur__layer progressive-blur__layer--1" />
      <div className="progressive-blur__layer progressive-blur__layer--2" />
      <div className="progressive-blur__layer progressive-blur__layer--3" />
      <div className="progressive-blur__layer progressive-blur__layer--4" />
      <div className="progressive-blur__layer progressive-blur__layer--5" />
    </div>
  );
}
