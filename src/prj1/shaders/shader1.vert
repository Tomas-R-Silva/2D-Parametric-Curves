#version 300 es

precision mediump float;

in float a_idx;
uniform float u_maxT;
uniform float u_maxIdx;
uniform float u_a;
uniform float u_b;
uniform float u_c;
uniform float u_zoom;
uniform float u_aspRt;

in float v_color;
out float v_Hue;

uniform float u_offsetX;
uniform float u_offsetY;


void main() {
    float t = (a_idx * u_maxT)/u_maxIdx;
    float x = (cos(u_a*t) + (cos(u_b*t)/2.0) + (sin(u_c*t)/3.0)) * u_zoom;
    float y = (sin(u_a*t) + (sin(u_b*t)/2.0) + (cos(u_c*t)/3.0)) * u_zoom;
    x = x + u_offsetX;
    y = y + u_offsetY;
    gl_Position = vec4(x*u_aspRt, y, 0.0f, 1.0f);
    gl_PointSize = 5.0;
    v_Hue = v_color;
}
