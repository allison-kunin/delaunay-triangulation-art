

function playAnimation(ctx) {
    return new Promise((resolve) => {
        const checkbox = document.getElementById("showAnimationCheckbox");
        let timeoutId;
        let frameId;
        let finished = false;

        function finish() {
            if (finished) {
                return;
            }

            finished = true;
            clearTimeout(timeoutId);
            if (frameId !== undefined) {
                cancelAnimationFrame(frameId);
            }
            checkbox.removeEventListener("change", handleCheckboxChange);
            resolve();
        }

        function handleCheckboxChange() {
            if (!checkbox.checked) {
                finish();
            }
        }

        function nextFrame() {
            if (!checkbox.checked || currentStep >= animationSteps.length) {
                finish();
                return;
            }

            renderStep(animationSteps[currentStep], ctx);
            currentStep++;
            const speed = document.getElementById("animationSpeedSlider").value;

            timeoutId = setTimeout(() => {
                frameId = requestAnimationFrame(nextFrame);
            }, speed);
        }

        checkbox.addEventListener("change", handleCheckboxChange);
        nextFrame();
    });
}

let highlightedCircle = null;
let highlightedTriangle = null;
let highlightedEdge = null;

let animationTriangles = [];
let animationEdges = [];
let animationPoints = [];

function renderStep(step, ctx) {
    switch (step.type) {
        case "addPoint":
            animationPoints.push(step.point);
            break;
        case "showCircumcircle":
            highlightedCircle = step.triangle.circumcircle;
            break;
        case "highlightBadTriangle":
            highlightedTriangle = step.triangle;
            break;
        case "removeBadTriangle":
            highlightedTriangle = null;
            highlightedCircle = null;
            animationTriangles = animationTriangles.filter(function(triangle) {
                return triangle !== step.triangle;
            });
            animationEdges = animationEdges.filter(function(edge) {
                return !(edge.point1 === step.triangle.point1 && edge.point2 === step.triangle.point2) &&
                       !(edge.point1 === step.triangle.point2 && edge.point2 === step.triangle.point3) &&
                       !(edge.point1 === step.triangle.point3 && edge.point2 === step.triangle.point1);
            });
            break;
        case "showEdge":
            animationEdges.push(step.edge);
            break;
        case "addNewTriangle":
            animationTriangles.push(step.triangle);
            break;
    }
    redraw(ctx);
}

function redraw(ctx) {

    clearCanvasAndRedrawImage();

    drawAnimationPoints(ctx);
    drawAnimationTriangles(ctx);
    drawAnimationEdges(ctx);

    if (highlightedCircle) {
        drawCircumcircle(highlightedCircle, "black", ctx);
    }

    if (highlightedTriangle) {
        drawAnimationTriangle(highlightedTriangle, "red", ctx);
    }

    if (highlightedEdge) {
        ctx.strokeStyle = "black";
        ctx.beginPath();
        ctx.moveTo(highlightedEdge.point1.x, highlightedEdge.point1.y);
        ctx.lineTo(highlightedEdge.point2.x, highlightedEdge.point2.y);
        ctx.stroke();
    }
}

function drawAnimationPoints(ctx) {
    ctx.fillStyle = document.getElementById("lineColor").value;
    animationPoints.forEach(function(point) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 2, 0, 2 * Math.PI);
        ctx.fill();
    });
}


function drawAnimationTriangles(ctx) {
    animationTriangles.forEach(function(triangle) {
        ctx.strokeStyle = document.getElementById("lineColor").value;
        ctx.beginPath();
        ctx.moveTo(triangle.point1.x, triangle.point1.y);
        ctx.lineTo(triangle.point2.x, triangle.point2.y);
        ctx.lineTo(triangle.point3.x, triangle.point3.y);
        ctx.lineTo(triangle.point1.x, triangle.point1.y);
        ctx.stroke();
        ctx.closePath();
    });
}

function drawAnimationEdges(ctx) {
    animationEdges.forEach(function(edge) {
        ctx.strokeStyle = document.getElementById("lineColor").value;
        ctx.beginPath();
        ctx.moveTo(edge.point1.x, edge.point1.y);
        ctx.lineTo(edge.point2.x, edge.point2.y);
        ctx.stroke();
        ctx.closePath();
    });
}

function drawCircumcircle(circle, color, ctx) {
    ctx.strokeStyle = color;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.arc(circle.center.x, circle.center.y, circle.radius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.closePath();
    ctx.setLineDash([]);
}

function drawAnimationTriangle(triangle, color, ctx) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(triangle.point1.x, triangle.point1.y);
    ctx.lineTo(triangle.point2.x, triangle.point2.y);
    ctx.lineTo(triangle.point3.x, triangle.point3.y);
    ctx.lineTo(triangle.point1.x, triangle.point1.y);
    ctx.closePath();
    ctx.stroke();
}

function clearAnimation() {
    animationPoints = [];
    animationTriangles = [];
    animationEdges = [];
    highlightedCircle = null;
    highlightedTriangle = null;
    highlightedEdge = null;
}