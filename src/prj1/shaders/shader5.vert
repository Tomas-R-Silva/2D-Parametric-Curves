#version 300 es

precision mediump float;

const float E = 2.718;

in float a_idx;
uniform float u_maxT;
uniform float u_maxIdx;
uniform float u_a;
uniform float u_b;
uniform float u_zoom;
uniform float u_aspRt;

in float v_color;
out float v_Hue;

uniform float u_offsetX;
uniform float u_offsetY;


void main() {
    float t = (a_idx * u_maxT)/u_maxIdx;
    float x = (sin(u_a*t) * (pow(E,cos(u_a*t)) - 2.0 * cos(u_b*t))) * u_zoom;
    float y = (cos(u_a*t) * (pow(E,cos(u_a*t)) - 2.0 * cos(u_b*t))) * u_zoom;
    x = x + u_offsetX;
    y = y + u_offsetY;
    gl_Position = vec4(x*u_aspRt, y, 0.0f, 1.0f);
    gl_PointSize = 5.0;
    v_Hue = v_color;
}
