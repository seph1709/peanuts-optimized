#version 450
#extension GL_GOOGLE_include_directive : require
// PEANUTS OPTIMIZED: FSR 1 in one pass for a small upscale (vka_present.c fsr_copy, DM_VK_FSR_ONEPASS): RCAS straight from the game's picture, each of its taps a bilinear
// sample of the picture at that output pixel (k: picture pixel to texture coordinate), so there is no EASU pass and no intermediate image. The swapchain pixel q is turned
// back to the picture's pixel as in fsr_rcas.frag
layout(set = 0, binding = 0) uniform sampler2D tex;
layout(push_constant) uniform P { uvec4 con0; ivec4 m; ivec2 t; vec2 pad; vec4 k; } pc;
layout(location = 0) out vec4 o;
#define A_GPU 1
#define A_GLSL 1
#include "ffx_a.h"
#define FSR_RCAS_F 1
AF4 FsrRcasLoadF(ASU2 p) { return textureLod(tex, (vec2(p) + 0.5) * pc.k.xy + pc.k.zw, 0.0); }
void FsrRcasInputF(inout AF1 r, inout AF1 g, inout AF1 b) {}
#include "ffx_fsr1.h"
void main() {
    ivec2 q = ivec2(gl_FragCoord.xy);
    AF3 c;
    FsrRcasF(c.r, c.g, c.b, AU2(q.x * pc.m.xy + q.y * pc.m.zw + pc.t), pc.con0);
    o = vec4(c, 1.0);
}
