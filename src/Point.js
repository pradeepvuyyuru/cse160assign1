// Point.js - Pradeep Vuyyuru

class Point {
  constructor() {
    this.position = [0, 0];
    this.color = [1, 1, 1, 1];
    this.size = 10;
  }

  render() {
    // need to disable the array so vertexAttrib3f works
    // (drawTriangle leaves it enabled and that breaks point drawing)
    gl.disableVertexAttribArray(a_Position);
    gl.uniform4f(u_FragColor, this.color[0], this.color[1], this.color[2], this.color[3]);
    gl.uniform1f(u_Size, this.size);
    gl.vertexAttrib3f(a_Position, this.position[0], this.position[1], 0.0);
    gl.drawArrays(gl.POINTS, 0, 1);
  }
}