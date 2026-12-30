/**
 * Open the camera upright, so the stream gets the same picture as the screen. `openCamera()` from tryiton-live asks
 * for a wide one. A wide webcam works too: the browser cuts out the middle.
 */
export const openPortraitCamera = () =>
  navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 1280 }, frameRate: { ideal: 30, max: 30 } },
  });
