Java 17+ JDK · standard library only
java Raster.java --test
java Raster.java cube.png 0.6 0.4
java Raster.java pyramid.png 1.2 0.3 pyramid

Arguments: PNG output, yaw radians, pitch radians, optional "pyramid". Renders original fixed meshes by software triangle rasterization with depth buffering and flat lighting. This learning renderer assumes geometry stays in front of the camera; it is not a complete 3D engine.
