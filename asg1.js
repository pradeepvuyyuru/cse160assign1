// asg1.js - Pradeep Vuyyuru - Assignment 1

// Vertex shader - added u_Size uniform so we can control point size from JS
var VSHADER_SOURCE =
  'attribute vec4 a_Position;\n' +
  'uniform float u_Size;\n' +
  'void main() {\n' +
  '  gl_Position = a_Position;\n' +
  '  gl_PointSize = u_Size;\n' +
  '}\n';

// Fragment shader - uses a uniform color we pass in
var FSHADER_SOURCE =
  'precision mediump float;\n' +
  'uniform vec4 u_FragColor;\n' +
  'void main() {\n' +
  '  gl_FragColor = u_FragColor;\n' +
  '}\n';

// Global GL variables so other files can use them
var gl;
var canvas;
var a_Position;
var u_FragColor;
var u_Size;

// Global state - what the user has selected
var g_shapesList = [];        // all shapes to draw
var g_color = [1.0, 1.0, 1.0, 0.7];  // default white, slightly transparent
var g_size = 10;              // default brush size
var g_selectedShape = 'point'; // current brush type
var g_segments = 10;          // circle segment count

function main() {
  setupWebGL();
  connectVariablesToGLSL();

  // mouse down draws
  canvas.onmousedown = function(ev) { click(ev); };

  // mouse move only draws if button is held (ev.buttons == 1)
  canvas.onmousemove = function(ev) {
    if (ev.buttons == 1) click(ev);
  };

  gl.clearColor(0.0, 0.0, 0.0, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT);
}

function setupWebGL() {
  canvas = document.getElementById('webgl');
  // preserveDrawingBuffer helps a lot with performance during drag
  gl = canvas.getContext("webgl", { preserveDrawingBuffer: true });
  if (!gl) {
    console.log('Failed to get WebGL context');
    return;
  }
  // needed so alpha transparency actually works
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
}

function connectVariablesToGLSL() {
  if (!initShaders(gl, VSHADER_SOURCE, FSHADER_SOURCE)) {
    console.log('Failed to init shaders');
    return;
  }

  a_Position = gl.getAttribLocation(gl.program, 'a_Position');
  if (a_Position < 0) {
    console.log('Failed to get a_Position');
    return;
  }

  u_FragColor = gl.getUniformLocation(gl.program, 'u_FragColor');
  if (!u_FragColor) {
    console.log('Failed to get u_FragColor');
    return;
  }

  u_Size = gl.getUniformLocation(gl.program, 'u_Size');
  if (!u_Size) {
    console.log('Failed to get u_Size');
    return;
  }
}

function click(ev) {
  // convert mouse coords to WebGL coords (-1 to 1)
  var x = ev.clientX;
  var y = ev.clientY;
  var rect = ev.target.getBoundingClientRect();
  x = ((x - rect.left) - canvas.width / 2) / (canvas.width / 2);
  y = (canvas.height / 2 - (y - rect.top)) / (canvas.height / 2);

  // make the right kind of shape and save current settings into it
  var shape;
  if (g_selectedShape == 'point') {
    shape = new Point();
  } else if (g_selectedShape == 'triangle') {
    shape = new Triangle();
  } else {
    shape = new Circle();
    shape.segments = g_segments;
  }

  shape.position = [x, y];
  shape.color = g_color.slice(); // copy so slider changes don't affect old shapes
  shape.size = g_size;

  g_shapesList.push(shape);
  renderAllShapes();
}

function renderAllShapes() {
  gl.clear(gl.COLOR_BUFFER_BIT);
  for (var i = 0; i < g_shapesList.length; i++) {
    g_shapesList[i].render();
  }
}

function clearCanvas() {
  g_shapesList = [];
  gl.clear(gl.COLOR_BUFFER_BIT);
}

function selectShape(type) {
  g_selectedShape = type;

  // update button highlights
  document.getElementById('btn-point').className = '';
  document.getElementById('btn-triangle').className = '';
  document.getElementById('btn-circle').className = '';
  document.getElementById('btn-' + type).className = 'active';
}

// draws a triangle given 6 coords [x1,y1, x2,y2, x3,y3]
// used by Triangle.js and the PV picture
function drawTriangle(coords) {
  var verts = new Float32Array(coords);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW);
  gl.vertexAttribPointer(a_Position, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(a_Position);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ---- PV Picture ----
// simple landscape with mountains, trees, sun, and PV initials
// sketched on graph paper using the -1 to 1 WebGL coordinate system
function drawPVPicture() {

  // shorthand so i don't repeat gl.uniform calls every time
  function tri(coords, r, g, b) {
    gl.uniform4f(u_FragColor, r, g, b, 1.0);
    gl.uniform1f(u_Size, 1.0);
    drawTriangle(coords);
  }

  // sky - two triangles to make a rectangle
  tri([-1, -1,  1, -1,  1,  1],  0.4, 0.7, 1.0);
  tri([-1, -1, -1,  1,  1,  1],  0.4, 0.7, 1.0);

  // sun (top right, made of 2 triangles)
  tri([0.6, 0.6,  0.9, 0.6,  0.75, 0.9],  1.0, 0.9, 0.2);
  tri([0.6, 0.6,  0.9, 0.6,  0.75, 0.3],  1.0, 0.85, 0.1);

  // mountains in the back (left mountain)
  tri([-1.0, -0.1,  -0.4, -0.1,  -0.7, 0.6],  0.5, 0.4, 0.6);
  // snow cap on left mountain
  tri([-0.7, 0.6,  -0.6, 0.3,  -0.8, 0.3],  0.95, 0.95, 0.95);

  // right mountain
  tri([-0.1, -0.1,  0.55, -0.1,  0.22, 0.55],  0.45, 0.35, 0.55);
  // snow cap on right mountain
  tri([0.22, 0.55,  0.12, 0.25,  0.32, 0.25],  0.95, 0.95, 0.95);

  // ground
  tri([-1, -1,  1, -1,  1, -0.1],  0.2, 0.55, 0.2);
  tri([-1, -1, -1, -0.1,  1, -0.1],  0.2, 0.55, 0.2);

  // tree on the left (trunk + two layers)
  tri([-0.88, -0.4,  -0.82, -0.4,  -0.85, -0.1],  0.4, 0.25, 0.1);
  tri([-0.97, -0.2,  -0.73, -0.2,  -0.85,  0.1],  0.1, 0.45, 0.1);
  tri([-0.93, 0.0,  -0.77, 0.0,  -0.85,  0.25],  0.1, 0.5, 0.1);

  // tree on the right
  tri([0.82, -0.4,  0.88, -0.4,  0.85, -0.1],  0.4, 0.25, 0.1);
  tri([0.73, -0.2,  0.97, -0.2,  0.85,  0.1],  0.1, 0.45, 0.1);
  tri([0.77, 0.0,  0.93, 0.0,  0.85,  0.25],  0.1, 0.5, 0.1);

  // ---- P initial ----
  // vertical bar of P
  tri([-0.45, -0.5,  -0.35, -0.5,  -0.45, 0.15],  0.9, 0.8, 0.1);
  tri([-0.35, -0.5,  -0.35, 0.15,  -0.45, 0.15],  0.9, 0.8, 0.1);
  // top bump of P
  tri([-0.35, 0.15,  -0.1, 0.15,  -0.35, -0.05],  0.9, 0.8, 0.1);
  tri([-0.1, 0.15,  -0.1, -0.05,  -0.35, -0.05],  0.9, 0.8, 0.1);
  // rounded end of P bump
  tri([-0.1, 0.15,  0.05, 0.05,  -0.1, -0.05],   0.9, 0.8, 0.1);

  // ---- V initial ----
  // left leg of V
  tri([0.1, 0.15,  0.22, 0.15,  0.22, -0.5],   0.2, 0.6, 1.0);
  tri([0.1, 0.15,  0.1, -0.5,   0.22, -0.5],   0.2, 0.6, 1.0);
  // right leg of V
  tri([0.34, 0.15,  0.46, 0.15,  0.46, -0.5],  0.2, 0.6, 1.0);
  tri([0.34, -0.5,  0.46, -0.5,  0.34, 0.15],  0.2, 0.6, 1.0);
  // bottom point of V
  tri([0.1, -0.5,  0.46, -0.5,  0.28, -0.7],   0.1, 0.5, 0.9);
}