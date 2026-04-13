// Circle.js - Pradeep Vuyyuru

class Circle {
  constructor() {
    this.position = [0, 0];
    this.color = [1, 1, 1, 1];
    this.size = 10;
    this.segments = 10;
  }

  render() {
    var x = this.position[0];
    var y = this.position[1];
    var r = this.size / 200; // radius in WebGL coords
    var n = this.segments;

    gl.uniform4f(u_FragColor, this.color[0], this.color[1], this.color[2], this.color[3]);
    gl.uniform1f(u_Size, this.size);

    // build the circle out of n triangles, each sharing the center point
    var angleStep = (2 * Math.PI) / n;
    for (var i = 0; i < n; i++) {
      var a1 = i * angleStep;
      var a2 = (i + 1) * angleStep;
      drawTriangle([
        x,                       y,                       // center
        x + r * Math.cos(a1),   y + r * Math.sin(a1),   // point on edge
        x + r * Math.cos(a2),   y + r * Math.sin(a2)    // next point on edge
      ]);
    }
  }
}
