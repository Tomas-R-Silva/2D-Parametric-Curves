#version 300 es

precision mediump float;

in float v_Hue;
uniform float u_Sat;
uniform float u_Val;

out vec4 frag_color;

void main() {
    vec3 rgb;  

    float i = floor(v_Hue * 6.0);
    int i_int = int(floor(v_Hue * 6.0));
    float f = v_Hue * 6.0 - i;
    float p = u_Val * (1.0 - u_Sat);
    float q = u_Val * (1.0 - f * u_Sat);
    float t = u_Val * (1.0 - (1.0 - f) * u_Sat);

    switch (i_int % 6) {
        case 0: rgb = vec3(u_Val, t, p); break;
        case 1: rgb = vec3(q, u_Val, p); break;
        case 2: rgb = vec3(p, u_Val, t); break;
        case 3: rgb = vec3(p, q, u_Val); break;
        case 4: rgb = vec3(t, p, u_Val); break;
        case 5: rgb = vec3(u_Val, p, q); break;
        default: break;
    }
    
    frag_color = vec4(rgb, 1.0f);
}