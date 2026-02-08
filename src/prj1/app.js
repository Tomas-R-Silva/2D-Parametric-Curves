/**
 * @author 
 * 68644 | Tomás Silva | tri.silva@campus.fct.unl.pt
 * 69029 | Gonçalo Guerreiro | gf.guerreiro@campus.fct.unl.pt
 * CGI P1
 */
import { loadShadersFromURLS, buildProgramFromSources, setupWebGL } from "../libs/utils.js";
import { vec2, flatten } from "../libs/MV.js";

let canvas;
let gl;
let program;
let vao;

let N_VERTICES = 60000.0;
const vertices = [];
const colors = [];

const HUE = 0.5;
const SATURATION = 1.0;
const VALUE = 1.0;

let tmax = 2.0*3.14;
let aspectRatio = 0.0;
let zoom = 1.0;
let lineOrPoints = true;

let draggingActive = false;
let prevX , prevY; 
let offsetX = 0.0;
let offsetY = 0.0;


const points = document.getElementById("points");
points.textContent = N_VERTICES;
const cID = document.getElementById("cID");
const tMax = document.getElementById("tMax");
tMax.textContent = tmax;
const tMin = document.getElementById("tMin");
tMin.textContent = 0.00;


const Curve3 = class{
    constructor(name, a, b, c, tmax){
        this.name=name;
        this.a = a;
        this.b = b;
        this.c = c;
        this.tmax = tmax;
        this.constA = a;
        this.constB = b;
        this.constC = c;
        this.selectedIndex = 1;
    }
    

    increase(){
        switch(this.selectedIndex){
            case 1:
                this.a=this.a+0.1;
                break;
            case 2:
                this.b=this.b+0.1;
                break;
            case 3:
                this.c=this.c+0.1;
                break;
        }
    }

    decrease(){
        switch(this.selectedIndex){
            case 1:
                this.a=this.a-0.1;
                break;
            case 2:
                this.b=this.b-0.1;
                break;
            case 3:
                this.c=this.c-0.1;
                break;
        }
    }

    increaseT(){
        this.tmax=this.tmax+0.1;
    }

    decreaseT(){
        this.tmax=this.tmax-0.1;
    }

    flipAnimation(){
        if(this.animating){
            this.animating = false;
        }else{
            this.animating = true;
        }
    }

    animateOn(){
        switch(this.selectedIndex){
            case 1:
                if(this.animating == true){
                    this.a += 0.02;        
                }
                break;
            case 2:
                if(this.animating == true){
                    this.b += 0.02;        
                }
                break;
            case 3:
                if(this.animating == true){
                    this.c += 0.02;        
                }
                break;
        }
    }

    next(){
        if(this.selectedIndex<3){
            this.selectedIndex = this.selectedIndex + 1;
        }
    }

    previous(){
        if(this.selectedIndex>1){
            this.selectedIndex = this.selectedIndex - 1;
        }
    }

    getCoeficients(){
        return [round(this.a), round(this.b) , round(this.c)];
    }

    reset(){
        this.a=this.constA;
        this.b=this.constB;
        this.c=this.constC;
    }

}

const Curve2 = class{
    constructor(name, a, b, tmax){
        this.name=name;
        this.a = a;
        this.b = b;
        this.tmax = tmax;
        this.constA = a;
        this.constB = b;
        this.selectedIndex = 1;
        this.animating = false;
    }
    

    increase(){
        switch(this.selectedIndex){
            case 1:
                this.a=this.a+0.1;
                break;
            case 2:
                this.b=this.b+0.1;
                break;
        }
    }

    decrease(){
        switch(this.selectedIndex){
            case 1:
                this.a=this.a-0.1;
                break;
            case 2:
                this.b=this.b-0.1;
                break;
        }
    }

    increaseT(){
        this.tmax=this.tmax+0.1;
    }

    decreaseT(){
        this.tmax=this.tmax-0.1;
    }

    flipAnimation(){
        if(this.animating){
            this.animating = false;
        }else{
            this.animating = true;
        }
    }

    animateOn(){
        switch(this.selectedIndex){
            case 1:
                if(this.animating == true){
                    this.a += 0.02;        
                }
                break;
            case 2:
                if(this.animating == true){
                    this.b += 0.02;        
                }
                break;
        }
    }

    next(){
        if(this.selectedIndex<2){
            this.selectedIndex = this.selectedIndex + 1;
        }
    }

    previous(){
        if(this.selectedIndex>1){
            this.selectedIndex = this.selectedIndex - 1;
        }
    }

    getCoeficients(){
        return [round(this.a), round(this.b)];
    }

    reset(){
        this.a=this.constA;
        this.b=this.constB;
        this.animating=false;
    }

}

const c1 = new Curve3("Curve 1",1.0,1.0,0.0,6.28);
const c2 = new Curve2("Curve 2",1.0,17.0,6.28);
const c3 = new Curve2("Curve 3",1.0,8.6,31.40);
const c4 = new Curve2("Curve 4",7.6,5.1,10);
const c5 = new Curve2("Curve 5",1.0,4.0,10);
const c6 = new Curve2("Curve 6",4.0,1.0,6.28);
const c7 = new Curve3("Curve 7",4.0,1.5,3.5,19);
const c8 = new Curve2("Curve 8",1.0,10.0,19);
let chosenCurve = c1;


function resize(target) {
    // Aquire the new window dimensions
    const width = target.innerWidth;
    const height = target.innerHeight;
    aspectRatio = height/width;

    // Set canvas size to occupy the entire window
    canvas.width = width;
    canvas.height = height;


    // Set the WebGL viewport to fill the canvas completely
    gl.viewport(0, 0, width, height);
}


function round(number){
    return Math.round(number*100)/100
}

function setup(shaders) {
    canvas = document.getElementById("gl-canvas");
    gl = setupWebGL(canvas, { alpha: true, preserveDrawingBuffer: false });

    canvas.addEventListener("wheel" , (event) => { event.preventDefault();
        if(event.deltaY <0){
            zoom = zoom * 1.1;
        }else{
            zoom = zoom / 1.1;
        }
    });

    canvas.addEventListener("mousedown", (event)=> {
        draggingActive = true;
        prevX = event.clientX;
        prevY = event.clientY;
    });

    canvas.addEventListener("mouseup", () =>{
        draggingActive = false;
    });

    canvas.addEventListener("mousemove", (event) =>{
        if(!draggingActive){
            return;
        }
        const dx = event.clientX - prevX;  // quantos pixeis moveu  na horizontal
        const dy = event.clientY - prevY; // quantos pixeis moveu na vertical

        offsetX += dx / canvas.width * 3;  // webgl usa coordenadas [-1,1] preciso converter então dividimos pelo canvas 
        offsetY -= dy / canvas.height * 3; // *3 para o drag ser mais fluido

        prevX = event.clientX;
        prevY = event.clientY;

    });


    let coefs = document.getElementById("coefs");
    coefs.textContent = chosenCurve.getCoeficients();
    
    window.onkeydown = function(event) {
        const key = event.key;
        switch (key) {
            case 'h':
                const panelTop = document.getElementById("overlay");
                const panelBottom = document.getElementById("overlay-bottom");
                if (panelTop.style.display === 'none') {
                    panelTop.style.display = 'inline';
                    panelBottom.style.display = 'inline';
                } else {
                    panelTop.style.display = 'none';
                    panelBottom.style.display = 'none';
                }
                break;
            case '1':
                cID.textContent = "Curve 1";
                chosenCurve = c1;
                program = buildProgramFromSources(gl, shaders["shader1.vert"], shaders["shader.frag"]);
                break;
            case '2':
                cID.textContent = "Curve 2";
                chosenCurve = c2;
                program = buildProgramFromSources(gl, shaders["shader2.vert"], shaders["shader.frag"]);
                break;
            case '3':
                cID.textContent = "Curve 3";
                chosenCurve = c3;
                program = buildProgramFromSources(gl, shaders["shader3.vert"], shaders["shader.frag"]);
                break;
            case '4':
                cID.textContent = "Curve 4";
                chosenCurve = c4;
                program = buildProgramFromSources(gl, shaders["shader4.vert"], shaders["shader.frag"]);
                break;
            case '5':
                cID.textContent = "Curve 5";
                chosenCurve = c5;
                program = buildProgramFromSources(gl, shaders["shader5.vert"], shaders["shader.frag"]);
                break;
            case '6':
                cID.textContent = "Curve 6";
                chosenCurve = c6;
                program = buildProgramFromSources(gl, shaders["shader6.vert"], shaders["shader.frag"]);
                break;
            case '7':
                cID.textContent = "Curve 7";
                chosenCurve = c7;
                program = buildProgramFromSources(gl, shaders["shader7.vert"], shaders["shader.frag"]);
                break;
            case '8':
                cID.textContent = "Curve 8";
                chosenCurve = c8;
                program = buildProgramFromSources(gl, shaders["shader8.vert"], shaders["shader.frag"]);
                break;
            case '+':
                if(N_VERTICES < 60000){
                    N_VERTICES = N_VERTICES + 500;
                    points.textContent = N_VERTICES;
                }
                break;
            case '-':
                if(N_VERTICES > 500){
                    N_VERTICES = N_VERTICES - 500;
                    points.textContent = N_VERTICES;
                }
                break;
            case 'ArrowUp':
                chosenCurve.increase();
                break;
            case 'ArrowDown':
                chosenCurve.decrease();
                break;
            case 'ArrowLeft':
                chosenCurve.previous();
                break;
            case 'ArrowRight':
                chosenCurve.next();
                break;
            case 'PageUp':
                tmax = chosenCurve.increaseT();
                break;
            case 'PageDown':
                tmax = chosenCurve.decreaseT();
                break;
            case ' ':
                chosenCurve.flipAnimation();
                break;
            case 'p':
                if (lineOrPoints){
                    lineOrPoints = false;
                }else{
                    lineOrPoints = true;
                }
                break;
            case 'r':
                chosenCurve.reset()
                break;
        }
    };

    // Create WebGL programs
    program = buildProgramFromSources(gl, shaders["shader1.vert"], shaders["shader.frag"]);
    cID.textContent = "Curve 1";

    //Gera um array com nr's de 0 a N_VERTICES
    function generateVertices(count){
        for (let idx = 0; idx < count; idx++) {
            vertices.push(idx + .0);
        }
    }

    generateVertices(N_VERTICES);

    //Gera um array com X nr's entre 0 e 1 com X = N_VERTICES
    function generateColors(count){
        for (let idx = 0; idx < count; idx++) {
            colors.push(idx/count);
        }
    }

    generateColors(N_VERTICES);
         
    // VERTICES
    const aBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, aBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(vertices), gl.STATIC_DRAW);
         
    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const a_idx = gl.getAttribLocation(program, "a_idx");    
    gl.vertexAttribPointer(a_idx, 1, gl.FLOAT, false, 0, 0);    
    gl.enableVertexAttribArray(a_idx);


    // CORES
    const colorBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(colors), gl.STATIC_DRAW);

    const v_color = gl.getAttribLocation(program, "v_color");
    gl.vertexAttribPointer(v_color, 1, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(v_color);



    gl.bindVertexArray(null);

    resize(window);
    window.addEventListener('resize', () => resize(window));

    gl.clearColor(0.0, 0.0, 0.0, 1.0);

    window.requestAnimationFrame(animate);
}

function animate(timestamp) {
    window.requestAnimationFrame(animate);

    chosenCurve.animateOn();
    coefs.textContent = chosenCurve.getCoeficients();
    tMax.textContent = round(chosenCurve.tmax);


    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.bindVertexArray(vao);

    const u_maxIdx = gl.getUniformLocation(program, "u_maxIdx");
    gl.uniform1f(u_maxIdx, N_VERTICES);
    const u_maxT = gl.getUniformLocation(program, "u_maxT");
    gl.uniform1f(u_maxT, chosenCurve.tmax);

    const u_zoom = gl.getUniformLocation(program,"u_zoom");
    gl.uniform1f(u_zoom, zoom);
    const u_aspRt = gl.getUniformLocation(program,"u_aspRt");
    gl.uniform1f(u_aspRt, aspectRatio);


    const u_a = gl.getUniformLocation(program, "u_a");
    gl.uniform1f(u_a, chosenCurve.a);
    const u_b = gl.getUniformLocation(program, "u_b");
    gl.uniform1f(u_b, chosenCurve.b);
    if(chosenCurve.name == "Curve 1"||chosenCurve.name == "Curve 7"){
        const u_c = gl.getUniformLocation(program, "u_c");
        gl.uniform1f(u_c, chosenCurve.c);
    }


    const u_Hue = gl.getUniformLocation(program, "u_Hue");
    gl.uniform1f(u_Hue, HUE);
    const u_Sat = gl.getUniformLocation(program, "u_Sat");
    gl.uniform1f(u_Sat, SATURATION);
    const u_val = gl.getUniformLocation(program, "u_Val");
    gl.uniform1f(u_val, VALUE);

    const  u_offsetX = gl.getUniformLocation(program, "u_offsetX");
    gl.uniform1f(u_offsetX, offsetX);
    const u_offsetY = gl.getUniformLocation(program, "u_offsetY");
    gl.uniform1f(u_offsetY, offsetY);


    if (lineOrPoints){
        gl.drawArrays(gl.POINTS, 0, N_VERTICES);
    }else{
        gl.drawArrays(gl.LINES, 0, N_VERTICES);
    }


    // Some drawing code...
    gl.useProgram(null);
}

loadShadersFromURLS(["shader1.vert", "shader2.vert", "shader3.vert", "shader4.vert", "shader5.vert", "shader6.vert", "shader7.vert", "shader8.vert", "shader.frag"]).then(shaders => setup(shaders));
