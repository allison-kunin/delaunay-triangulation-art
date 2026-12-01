// global variables
var MAX_WIDTH = 1000;
var MAX_HEIGHT = 1000;
var imageLoader;    // uploaded image file
var image;          // image object
var canvas;         // canvas for image
var ctx;            // canvas context


var triangulationMade = false;
var points = new Set(); // points in the triangulation

// wait for window to load before starting script
window.onload = init;


function init(){
    imageLoader = document.getElementById('imageLoader');
    canvas = document.getElementById('imageCanvas');
    ctx = canvas.getContext('2d'); 
    imageLoader.addEventListener('change', handleImage, false);
    canvas.addEventListener('click', handlePointClick, false);
    download = document.getElementById('downloadButton');
    download.addEventListener('click', handleDownload, false);
}

function handlePointClick(event) {
      const rect = canvas.getBoundingClientRect();

      const x = Math.floor(event.clientX - rect.left);
      const y = Math.floor(event.clientY - rect.top);
      // console.log("clicked at: ", x, y);

      points.add(new Point(x, y));
      ctx.fillStyle = document.getElementById("lineColor").value;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, 2, 0, 2 * Math.PI);
      ctx.fill();
      triangulationMade = false;
}

function handleImage(e){
    var reader = new FileReader();
    clearCanvas();
    reader.onload = function(event){
        image = new Image();
        image.onload = function(){
            const scale = Math.min(
                MAX_WIDTH / image.width,
                MAX_HEIGHT / image.height,
                1
            );
            const width = Math.round(image.width * scale);
            const height = Math.round(image.height * scale);
            canvas.width = width;
            canvas.height = height;
            ctx.drawImage(image, 0, 0, width, height);
        }
        image.src = event.target.result;
    }
    reader.readAsDataURL(e.target.files[0]);     
}

function handleDownload() {
    // Convert to data URL
    let canvasUrl = canvas.toDataURL();
    // Create anchor and set the href value to data URL
    const createEl = document.createElement('a');
    createEl.href = canvasUrl;
    createEl.download = "delaunay-triangulation-image";
    createEl.click();
    createEl.remove();
}

function clearCanvasAndRedrawImage() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (image != null) {
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    }
}

function clearCanvas() {
    // reset everything
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    points = new Set();
    triangulationMade = false;
    clearAnimation();
}

function clearArtwork() {
    // clear Canvas and redraw image
    clearCanvasAndRedrawImage();
    // but also need to reset triangulation
    points = new Set();
    triangulationMade = false;
    clearAnimation();
}

function generateRandomPoints() {
    // start by clearing the canvas (and redraw image)
    clearCanvasAndRedrawImage();
    // reset
    points = new Set();
    triangulationMade = false;

    // user input number of points
    const numPoints = parseInt(document.getElementById("numPointsValue").innerHTML);

    const width = canvas.width;
    const height = canvas.height;

    // randomly generate and draw points
    ctx.fillStyle = document.getElementById("lineColor").value;
    ctx.beginPath();
    for (let i = 0; i < numPoints; i++) {
        const x = Math.floor(Math.random() * (width));
        const y = Math.floor(Math.random() * (height));
        points.add(new Point(x, y));
        ctx.moveTo(x, y);
        ctx.arc(x, y, 2, 0, 2 * Math.PI);
        ctx.fill();
    }
}

let borderPoints = new Set();

async function createDelaunayTriangulation(startPaused = false) {
    // add points around the canvas border to make the convex hull = the canvas border
    if (!triangulationMade) {
        borderPoints = new Set();
        for (let x = 0; x < canvas.width; x += (canvas.width-1) / 10) {
            borderPoints.add(new Point(Math.round(x), 0));
            borderPoints.add(new Point(Math.round(x), (canvas.height-1)));
        }
        for (let y = (canvas.height-1) / 10; y <= canvas.height - (canvas.height-1) / 10; y += (canvas.height-1) / 10) {
            borderPoints.add(new Point(0, Math.round(y)));
            borderPoints.add(new Point((canvas.width-1), Math.round(y)));
        }
    }
    
    clearCanvasAndRedrawImage();
    await runSequence(startPaused);
}

async function runSequence(startPaused = false) {
    // create triangulation and draw it
    await triangulate([...points, ...borderPoints], ctx, startPaused);
    colorTriangles(ctx, triangles);
    triangulationMade = true;
}

function updateLineColor() {
    if (triangulationMade) {
        drawMainTriangulation(ctx, triangles);
    } else {
        // update points to be the correct color
        clearCanvasAndRedrawImage();
        ctx.fillStyle = document.getElementById("lineColor").value;
        ctx.beginPath();
        points.forEach(function(point) {
            ctx.moveTo(point.x, point.y);
            ctx.arc(point.x, point.y, 2, 0, 2 * Math.PI);
            ctx.fill();
        });
    }
}

