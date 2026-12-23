// Warm the WebGL graph before the app hydrates. This file has no JSX, so it can
// load from the document head without the React Refresh preamble.
import "@react-three/fiber";
import "three";
