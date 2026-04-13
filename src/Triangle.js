// Triangle.js - Pradeep Vuyyuru

class Triangle {
  constructor() {
    this.position = [0, 0];
    this.color = [1, 1, 1, 1];
    this.size = 10;
  }

  render() {
    var x = this.position[0];
    var y = this.position[1];
    var d = this.size / 200; // scale size to WebGL coords

    gl.uniform4f(u_FragColor, this.color[0], this.color[1], this.color[2], this.color[3]);
    gl.uniform1f(u_Size, this.size);

    // draw a triangle centered on the click position
    drawTriangle([
      x,      y + d,
      x - d,  y - d,
      x + d,  y - d
    ]);
  }
}
