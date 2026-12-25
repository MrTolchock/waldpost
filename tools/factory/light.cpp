/* Works out the light in the dwarfs' works: at every corner of the hall and on a grid of points in its air (for whatever
   moves there), with real shadows and with light thrown from wall to wall. Three lights are kept apart, so that the game
   can turn each one up and down: 0 lanterns, 1 the fires, 2 the day from above.
   g++ -O3 -march=native -pthread light.cpp -o light;  ./light in.bin out.bin        (written and read by build.mjs)
   Mode 1 only asks how much each corner of a loose piece is hidden by its own piece. */
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <thread>
#include <atomic>
#include <algorithm>
#include <functional>
using namespace std;
struct V { float x, y, z; V operator+(V b) const { return {x+b.x,y+b.y,z+b.z}; } V operator-(V b) const { return {x-b.x,y-b.y,z-b.z}; } V operator*(float s) const { return {x*s,y*s,z*s}; } V operator*(V b) const { return {x*b.x,y*b.y,z*b.z}; } };
static float dot(V a, V b) { return a.x*b.x+a.y*b.y+a.z*b.z; } static V cross(V a, V b) { return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x}; } static V norm(V a) { float l = sqrtf(dot(a,a)); return l > 0 ? a*(1/l) : V{0,1,0}; }
struct Rng { uint32_t s; float f() { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return (s >> 8) / 16777216.f; } };
struct Light { int type, group; V p, d; float r; V c; float lobe; };
struct Tri { V a, e1, e2; int i; };
struct Node { float lo[3], hi[3]; int left, n; };
struct Bvh { vector<Node> nodes; vector<Tri> t;
  void build(vector<Tri> in) { t = move(in); nodes.clear(); nodes.reserve(t.size()*2+2); nodes.push_back({}); if (!t.empty()) split(0, 0, (int)t.size()); }
  static V mid(const Tri& q) { return q.a + (q.e1 + q.e2) * (1/3.f); }
  void split(int k, int from, int to) { Node q; for (int a = 0; a < 3; a++) q.lo[a] = 1e9, q.hi[a] = -1e9; float cl[3] = {1e9,1e9,1e9}, ch[3] = {-1e9,-1e9,-1e9};
    for (int i = from; i < to; i++) { V v[3] = {t[i].a, t[i].a+t[i].e1, t[i].a+t[i].e2}; for (auto& w : v) { float f[3] = {w.x,w.y,w.z}; for (int a = 0; a < 3; a++) q.lo[a] = min(q.lo[a], f[a]), q.hi[a] = max(q.hi[a], f[a]); } V m = mid(t[i]); float f[3] = {m.x,m.y,m.z}; for (int a = 0; a < 3; a++) cl[a] = min(cl[a], f[a]), ch[a] = max(ch[a], f[a]); }
    int n = to - from; q.left = from; q.n = n; if (n > 4) { int ax = 0; for (int a = 1; a < 3; a++) if (ch[a]-cl[a] > ch[ax]-cl[ax]) ax = a; float w = ch[ax]-cl[ax]; if (w > 1e-7f) { const int B = 12; int cnt[B] = {}; float bl[B][3], bh[B][3]; for (int b = 0; b < B; b++) for (int a = 0; a < 3; a++) bl[b][a] = 1e9, bh[b][a] = -1e9; auto bin = [&](const Tri& z) { V m = mid(z); float f = ax == 0 ? m.x : ax == 1 ? m.y : m.z; return min(B-1, (int)((f-cl[ax])/w*B)); };
        for (int i = from; i < to; i++) { int b = bin(t[i]); cnt[b]++; V v[3] = {t[i].a, t[i].a+t[i].e1, t[i].a+t[i].e2}; for (auto& u : v) { float f[3] = {u.x,u.y,u.z}; for (int a = 0; a < 3; a++) bl[b][a] = min(bl[b][a], f[a]), bh[b][a] = max(bh[b][a], f[a]); } }
        float best = 1e30; int cut = -1; for (int c = 1; c < B; c++) { float cost = 0; for (int s = 0; s < 2; s++) { float l[3] = {1e9,1e9,1e9}, h[3] = {-1e9,-1e9,-1e9}; int m = 0; for (int b = s ? c : 0; b < (s ? B : c); b++) if (cnt[b]) { m += cnt[b]; for (int a = 0; a < 3; a++) l[a] = min(l[a], bl[b][a]), h[a] = max(h[a], bh[b][a]); } if (!m) { cost = 1e30; break; } float x = h[0]-l[0], y = h[1]-l[1], z = h[2]-l[2]; cost += (x*y+y*z+z*x)*m; } if (cost < best) best = cost, cut = c; }
        if (cut > 0) { auto it = partition(t.begin()+from, t.begin()+to, [&](const Tri& z) { return bin(z) < cut; }); int m = int(it - t.begin()); int L = (int)nodes.size(); nodes.push_back({}); nodes.push_back({}); q.left = L; q.n = 0; nodes[k] = q; split(L, from, m); split(L+1, m, to); return; } } }
    nodes[k] = q; }
  /** nearest hit: index into t, distance, barycentric; any: is there anything before tmax */
  bool hit(V o, V d, float tmax, int& id, float& T, float& U, float& W, bool any = false) const { V inv{1/(fabsf(d.x)<1e-9f?1e-9f:d.x), 1/(fabsf(d.y)<1e-9f?1e-9f:d.y), 1/(fabsf(d.z)<1e-9f?1e-9f:d.z)}; int st[64], sp = 0; st[sp++] = 0; T = tmax; id = -1; float O[3] = {o.x,o.y,o.z}, I[3] = {inv.x,inv.y,inv.z};
    auto box = [&](const Node& q) { float a = 0, b = T; for (int k = 0; k < 3; k++) { float x = (q.lo[k]-O[k])*I[k], y = (q.hi[k]-O[k])*I[k]; if (x > y) swap(x, y); a = max(a, x); b = min(b, y); } return a <= b ? a : 1e30f; };
    while (sp) { const Node& q = nodes[st[--sp]]; if (box(q) > T) continue; if (q.n) { for (int i = q.left; i < q.left+q.n; i++) { const Tri& z = t[i]; V p = cross(d, z.e2); float det = dot(z.e1, p); if (fabsf(det) < 1e-12f) continue; float f = 1/det; V s = o - z.a; float u = dot(s, p)*f; if (u < 0 || u > 1) continue; V r = cross(s, z.e1); float v = dot(d, r)*f; if (v < 0 || u+v > 1) continue; float h = dot(z.e2, r)*f; if (h > 1e-4f && h < T) { T = h; id = i; U = u; W = v; if (any) return true; } } }
      else { float a = box(nodes[q.left]), b = box(nodes[q.left+1]); if (a < b) { if (b < 1e29f) st[sp++] = q.left+1; if (a < 1e29f) st[sp++] = q.left; } else { if (a < 1e29f) st[sp++] = q.left; if (b < 1e29f) st[sp++] = q.left+1; } } }
    return id >= 0; }
};
static void par(int n, function<void(int,int)> f) { int T = max(1u, thread::hardware_concurrency()); atomic<int> next{0}; vector<thread> w; for (int t = 0; t < T; t++) w.emplace_back([&] { for (;;) { int a = next.fetch_add(256); if (a >= n) break; f(a, min(n, a+256)); } }); for (auto& q : w) q.join(); }
static V around(V n, float u, float v) { float r = sqrtf(u), a = 6.2831853f*v; V t = fabsf(n.y) < .9f ? norm(cross({0,1,0}, n)) : norm(cross({1,0,0}, n)), b = cross(n, t); return norm(t*(r*cosf(a)) + b*(r*sinf(a)) + n*sqrtf(max(0.f, 1-u))); }
int main(int argc, char** argv) {
  FILE* f = fopen(argv[1], "rb"); int h[10]; if (!f || fread(h, 4, 10, f) != 10) return 1; const int nv = h[0], nt = h[1], nl = h[2], gx = h[3], gy = h[4], gz = h[5], rays = h[6], passes = h[7], mode = h[8]; float bb[6]; if (fread(bb, 4, 6, f) != 6) return 1;
  vector<V> P(nv), N(nv), A(nv); vector<int> piece(nv); vector<int> I(nt*3); vector<Light> L(nl);
  if ((int)fread(P.data(), 12, nv, f) != nv || (int)fread(N.data(), 12, nv, f) != nv || (int)fread(A.data(), 12, nv, f) != nv || (int)fread(piece.data(), 4, nv, f) != nv || (int)fread(I.data(), 12, nt, f) != nt) return 1;
  for (auto& l : L) { float q[14]; if (fread(q, 4, 14, f) != 14) return 1; l = {(int)q[0], (int)q[1], {q[2],q[3],q[4]}, norm({q[5],q[6],q[7]}), q[8], {q[9],q[10],q[11]}, q[12]}; } fclose(f);
  auto tri = [&](int k) { V a = P[I[k*3]]; return Tri{a, P[I[k*3+1]]-a, P[I[k*3+2]]-a, k}; }; FILE* o = fopen(argv[2], "wb");
  if (mode == 1) { vector<float> ao(nv, 1); int np = 0; for (int p : piece) np = max(np, p+1); vector<vector<Tri>> by(np); for (int k = 0; k < nt; k++) by[piece[I[k*3]]].push_back(tri(k)); vector<vector<int>> vs(np); for (int i = 0; i < nv; i++) vs[piece[i]].push_back(i);
    for (int p = 0; p < np; p++) { Bvh b; b.build(by[p]); if (b.t.empty()) continue; auto& q = vs[p]; par((int)q.size(), [&](int s, int e) { for (int z = s; z < e; z++) { int i = q[z]; Rng r{(uint32_t)(i*7919+13)}; float open = 0; for (int k = 0; k < rays; k++) { V d = around(N[i], (k+r.f())/rays, r.f()); int id; float T, u, v; if (!b.hit(P[i]+N[i]*.004f, d, bb[0], id, T, u, v)) open += 1; else open += min(1.f, T/bb[0])*.7f; } ao[i] = open/rays; } }); }
    fwrite(ao.data(), 4, nv, o); fclose(o); return 0; }
  Bvh b; { vector<Tri> t; for (int k = 0; k < nt; k++) t.push_back(tri(k)); b.build(t); }
  struct E3 { V g[3]; }; vector<E3> D(nv), E(nv), G(nv); vector<char> bad(nv, 0);
  auto direct = [&](V p, V n, Rng& r, int samples, auto&& take) { for (auto& l : L) { V sum{0,0,0}; V dir{0,0,0}; for (int k = 0; k < samples; k++) { V q; if (l.type == 0) { V u = norm({r.f()*2-1, r.f()*2-1, r.f()*2-1}); q = l.p + u*l.r; } else { V t = fabsf(l.d.y) < .9f ? norm(cross({0,1,0}, l.d)) : norm(cross({1,0,0}, l.d)), s = cross(l.d, t); float a = 6.2831853f*r.f(), m = l.r*sqrtf(r.f()); q = l.p + t*(m*cosf(a)) + s*(m*sinf(a)); }
        V d = q - p; float dd = dot(d, d), len = sqrtf(dd); d = d*(1/len); float c = n.x == 9 ? 1 : dot(d, n); if (c <= 0) continue; float e = 1/(dd + l.r*l.r*.25f + .01f); if (l.type == 1) { float w = -dot(d, l.d); if (w <= 0) continue; e *= powf(w, l.lobe); } if (e*(l.c.x+l.c.y+l.c.z) < 2e-4f) continue; int id; float T, u, v; if (b.hit(p + (n.x == 9 ? V{0,0,0} : n*.003f), d, len - l.r*(l.type == 0 ? 1.6f : 0.f) - .01f, id, T, u, v, true)) continue; sum = sum + l.c*(e*c); dir = dir + d; }
      if (sum.x+sum.y+sum.z > 0) take(l.group, sum*(1.f/samples), norm(dir)); } };
  par(nv, [&](int s, int e) { for (int i = s; i < e; i++) { Rng r{(uint32_t)(i*9781+77)}; r.f(); E3 q{}; direct(P[i], N[i], r, 14, [&](int g, V c, V) { q.g[g] = q.g[g] + c; }); D[i] = q; } });
  // neighbours, to quieten what is left of the noise and to fill corners that lie inside something
  vector<vector<int>> near(nv); for (int k = 0; k < nt; k++) for (int a = 0; a < 3; a++) { near[I[k*3+a]].push_back(I[k*3+(a+1)%3]); near[I[k*3+a]].push_back(I[k*3+(a+2)%3]); }
  E = D; auto radiosity = [&](int id, float u, float v, int g) { int k = b.t[id].i, x = I[k*3], y = I[k*3+1], z = I[k*3+2]; float w = 1-u-v; V a = A[x]*w + A[y]*u + A[z]*v; return a*(E[x].g[g]*w + E[y].g[g]*u + E[z].g[g]*v); };
  auto outside = [&](int id, V d) { const Tri& z = b.t[id]; return dot(cross(z.e1, z.e2), d) < 0; };
  for (int pass = 0; pass < passes; pass++) { int n = pass == passes-1 ? rays : max(24, rays/3); par(nv, [&](int s, int e) { for (int i = s; i < e; i++) { Rng r{(uint32_t)(i*6271+pass*101+3)}; r.f(); E3 q{}; int back = 0; float turn = r.f(); for (int k = 0; k < n; k++) { float v = k*.6180339f + turn; V d = around(N[i], (k+r.f())/n, v - floorf(v)); int id; float T, u, w; if (!b.hit(P[i]+N[i]*.004f, d, 60, id, T, u, w)) continue; if (!outside(id, d)) { back++; continue; } for (int g = 0; g < 3; g++) q.g[g] = q.g[g] + radiosity(id, u, w, g); } for (auto& c : q.g) c = c*(1.f/max(1, n)); G[i] = q; bad[i] = back > n*.3f; } });
    for (int k = 0; k < 2; k++) { auto S = G; par(nv, [&](int s, int e) { for (int i = s; i < e; i++) { float w = 1; E3 q = G[i]; for (int j : near[i]) if (!bad[j]) { float c = max(0.f, dot(N[i], N[j])); c = c*c*c*.6f; w += c; for (int g = 0; g < 3; g++) q.g[g] = q.g[g] + G[j].g[g]*c; } for (auto& c : q.g) c = c*(1/w); S[i] = q; } }); G = S; }
    par(nv, [&](int s, int e) { for (int i = s; i < e; i++) for (int g = 0; g < 3; g++) E[i].g[g] = D[i].g[g] + G[i].g[g]; });
    for (int k = 0; k < 5; k++) { auto was = bad; for (int i = 0; i < nv; i++) if (was[i]) { E3 q{}; int m = 0; for (int j : near[i]) if (!was[j]) { m++; for (int g = 0; g < 3; g++) q.g[g] = q.g[g] + E[j].g[g]; } if (m) { for (auto& c : q.g) c = c*(1.f/m); E[i] = q; bad[i] = 0; } } } }
  fwrite(E.data(), 36, nv, o);
  int np = gx*gy*gz; vector<float> S(np*13, 0); par(np, [&](int s, int e) { for (int q = s; q < e; q++) { int x = q%gx, y = q/gx%gy, z = q/gx/gy; V p{bb[0]+(bb[3]-bb[0])*(x+.5f)/gx, bb[1]+(bb[4]-bb[1])*(y+.5f)/gy, bb[2]+(bb[5]-bb[2])*(z+.5f)/gz}; Rng r{(uint32_t)(q*3571+5)}; r.f(); float* w = &S[q*13]; int back = 0; const int n = 160; const V Y{.3f,.55f,.15f}; auto put = [&](int g, V c, V d, float m, float k) { float l = dot(c, Y)*m; w[g*4] += l*k; w[g*4+1] += l*d.x; w[g*4+2] += l*d.y; w[g*4+3] += l*d.z; };
      for (int k = 0; k < n; k++) { float c = 1-2*(k+.5f)/n, a = k*2.399963f, t = sqrtf(1-c*c); V d{cosf(a)*t, c, sinf(a)*t}; int id; float T, u, v; if (!b.hit(p, d, 60, id, T, u, v)) continue; if (!outside(id, d)) { back++; continue; } for (int g = 0; g < 3; g++) put(g, radiosity(id, u, v, g), d, 2.f/n, .5f); }
      direct(p, V{9,0,0}, r, 6, [&](int g, V c, V d) { put(g, c, d, .62f, .5f); }); w[12] = back > n/5 ? 0 : 1; } });
  fwrite(S.data(), 4, S.size(), o); fclose(o); return 0;
}
