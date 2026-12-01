
var Point = function(x, y) {
    this.x = x;
    this.y = y;
    this.equals = function(other) {
        return this.x == other.x && this.y == other.y;
    }
}

var Edge = function(p1, p2) {
    this.point1 = p1;
    this.point2 = p2;
    this.equals = function(other) {
        return (this.point1.equals(other.point1) && this.point2.equals(other.point2)) || 
        (this.point1.equals(other.point2) && this.point2.equals(other.point1));
    }
}

var Triangle = function(p1, p2, p3) {
    this.point1 = p1;
    this.point2 = p2;
    this.point3 = p3;
    this.circumcircle = calculateCircumcircle(this);
    this.avgColor = [0, 0, 0];
}

var Circumcircle = function(center, radius) {
    this.center = center;
    this.radius = radius;
}

function calculateCircumcircle(triangle) {
    // use determinate to compute circumcenter
    const D = 2 * (triangle.point1.x * (triangle.point2.y - triangle.point3.y) + triangle.point2.x * (triangle.point3.y - triangle.point1.y) + triangle.point3.x * (triangle.point1.y - triangle.point2.y));
    const cx = ((triangle.point1.x ** 2 + triangle.point1.y ** 2) * (triangle.point2.y - triangle.point3.y) + (triangle.point2.x ** 2 + triangle.point2.y ** 2) * (triangle.point3.y - triangle.point1.y) + (triangle.point3.x ** 2 + triangle.point3.y ** 2) * (triangle.point1.y - triangle.point2.y)) / D;
    const cy = ((triangle.point1.x ** 2 + triangle.point1.y ** 2) * (triangle.point3.x - triangle.point2.x) + (triangle.point2.x ** 2 + triangle.point2.y ** 2) * (triangle.point1.x - triangle.point3.x) + (triangle.point3.x ** 2 + triangle.point3.y ** 2) * (triangle.point2.x - triangle.point1.x)) / D;
    // use distance formula to compute circumradius
    const radius = Math.sqrt((cx - triangle.point1.x) ** 2 + (cy - triangle.point1.y) ** 2);
    return new Circumcircle(new Point(cx, cy), radius);
}

function inCircumcircle(point, circumcircle) {
    const distance = Math.sqrt((point.x - circumcircle.center.x) ** 2 + (point.y - circumcircle.center.y) ** 2);
    return distance <= circumcircle.radius;
}

function createSuperTriangle() {
    minX = 0;
    minY = 0;
    maxX = canvas.width - 1;
    maxY = canvas.height - 1;

    const dx = (maxX - minX) * 10;
    const dy = (maxY - minY) * 10;
    var superTriangle = new Triangle(
        new Point(minX - dx, minY - dy),
        new Point(maxX + dx, minY - dy),
        new Point((minX + maxX) / 2, maxY + dy)
    );
    return superTriangle;
}

let animationSteps = [];
let currentStep = 0;
let triangles = [];

async function triangulate(points, ctx, startPaused = false) {
    animationSteps = [];
    currentStep = 0;
    clearAnimation();
    var superTriangle = createSuperTriangle();
    triangles = [superTriangle];

    points = shuffle(points);

    points.forEach(function(point) {
        generateAnimationSteps(point);
    });

    await playAnimation(ctx, startPaused);

    // remove super triangle edges
    triangles = triangles.filter(function(triangle) {
        return !(triangle.point1 == superTriangle.point1 || triangle.point1 == superTriangle.point2 || triangle.point1 == superTriangle.point3
            || triangle.point2 == superTriangle.point1 || triangle.point2 == superTriangle.point2 || triangle.point2 == superTriangle.point3
            || triangle.point3 == superTriangle.point1 || triangle.point3 == superTriangle.point2 || triangle.point3 == superTriangle.point3);
    });
}
        
function generateAnimationSteps(point) {
    animationSteps.push({
        type: "addPoint",
        point: point
    });
    var edges = [];

    // remove triangles whose circumcircle contains the point
    var filteredTriangles = [];
    for (var i = 0; i < triangles.length; i++) {

        if (inCircumcircle(point, triangles[i].circumcircle)) {
            animationSteps.push({
            type: "showCircumcircle",
            triangle: triangles[i],
            point: point
            });
            animationSteps.push({
                type: "highlightBadTriangle",
                triangle: triangles[i],
                point: point
            })
            animationSteps.push({
                type: "removeBadTriangle",
                triangle: triangles[i]
            })
            edges.push(new Edge(triangles[i].point1, triangles[i].point2));
            edges.push(new Edge(triangles[i].point2, triangles[i].point3));
            edges.push(new Edge(triangles[i].point3, triangles[i].point1));
        }
        else {
            filteredTriangles.push(triangles[i]);
        }
    }
    triangles = filteredTriangles;

    // remove duplicate edges
    filteredEdges = [];
    for (var i = 0; i < edges.length; i++) {
        var isUnique = true;
        for (var j = 0; j < edges.length; j++) {
            if (i == j) continue;
            if (edges[i].equals(edges[j])) {
                isUnique = false;
                break;
            }
        }
        if (isUnique) {
            filteredEdges.push(edges[i]);
            animationSteps.push({
                type: "showEdge",
                edge: edges[i]
            })
        }
    }
    edges = filteredEdges;

    // add in new triangles
    edges.forEach(function(edge) {
        newTriangle = new Triangle(edge.point1, edge.point2, point);
        triangles.push(newTriangle);
        animationSteps.push({
            type: "addNewTriangle",
            triangle: newTriangle
        })
    });
}

function shuffle(array) {
  const copy = [...array]; 
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}
