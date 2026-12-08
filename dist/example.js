const Q = () => typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`;
class Y {
  constructor() {
    this.pending = /* @__PURE__ */ new Map(), this.subscribers = /* @__PURE__ */ new Map(), this.handleMessage = (e) => {
      const t = e.data;
      if (!(!t || typeof t != "object")) {
        if (t.kind === "response") {
          this.handleResponse(t);
          return;
        }
        t.kind === "push" && this.handlePush(t);
      }
    }, self.addEventListener("message", this.handleMessage);
  }
  call(e, t) {
    const r = Q(), o = { kind: "request", id: r, method: e, params: t };
    return new Promise((c, d) => {
      this.pending.set(r, { resolve: c, reject: d }), self.postMessage(o);
    });
  }
  emit(e, t) {
    const r = { kind: "event", method: e, params: t };
    self.postMessage(r);
  }
  subscribe(e, t) {
    let r = this.subscribers.get(e);
    return r || (r = /* @__PURE__ */ new Set(), this.subscribers.set(e, r)), r.add(t), () => {
      r?.delete(t);
    };
  }
  handleResponse(e) {
    const t = this.pending.get(e.id);
    t && (this.pending.delete(e.id), e.ok ? t.resolve(e.result) : t.reject(new Error(e.error ?? "RPC call failed.")));
  }
  handlePush(e) {
    const t = this.subscribers.get(e.channel);
    if (t?.size)
      for (const r of [...t])
        r(e.payload);
  }
}
let S = null;
const Z = () => (S || (S = new Y()), S), ee = (s) => String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"), I = /* @__PURE__ */ new Set(), A = (s, e) => {
  try {
    return s.run(e);
  } catch (t) {
    return I.has(s.source) || (I.add(s.source), console.warn(`[DisplayDuck] Template expression failed: {{ ${s.source} }}`, t)), "";
  }
}, R = (s, e) => {
  let t = "";
  for (const r of s) {
    if (r.type === "text") {
      t += r.value;
      continue;
    }
    if (r.type === "expr") {
      t += ee(A(r, e));
      continue;
    }
    if (r.type === "if") {
      A(r, e) && (t += R(r.children, e));
      continue;
    }
    const o = A(r, e);
    if (Array.isArray(o))
      for (const c of o) {
        const d = Object.create(e);
        d.__item = c, t += R(r.children, d);
      }
  }
  return t;
}, te = (s, e) => R(s, e), se = (s) => {
  if (typeof s != "function")
    return !1;
  const e = s;
  return e._isSignal === !0 && typeof e.set == "function" && typeof e.subscribe == "function";
}, re = (s) => {
  let e = s;
  const t = /* @__PURE__ */ new Set(), r = (() => e);
  return r._isSignal = !0, r.set = (o) => {
    if (!Object.is(e, o)) {
      e = o;
      for (const c of t)
        c(e);
    }
  }, r.update = (o) => {
    r.set(o(e));
  }, r.subscribe = (o) => (t.add(o), () => t.delete(o)), r;
}, ne = /* @__PURE__ */ new Set([
  // Worker/message-channel plumbing the RPC layer itself needs.
  "self",
  "postMessage",
  "addEventListener",
  "removeEventListener",
  "dispatchEvent",
  "onmessage",
  "onmessageerror",
  "onerror",
  "onunhandledrejection",
  "onrejectionhandled",
  "name",
  "close",
  // Timers / scheduling.
  "setTimeout",
  "clearTimeout",
  "setInterval",
  "clearInterval",
  "queueMicrotask",
  // Pure computation / encoding -- no network, no storage, no cross-context reach.
  "crypto",
  "Crypto",
  "CryptoKey",
  "SubtleCrypto",
  "TextEncoder",
  "TextDecoder",
  "structuredClone",
  "atob",
  "btoa",
  "URL",
  "URLSearchParams",
  "AbortController",
  "AbortSignal",
  // Pure string -> detached-tree parsing, no network/storage/rendering side
  // effects (parsed <script> tags are inert) -- safe to keep in a worker.
  "DOMParser",
  "XMLSerializer",
  "console",
  "performance",
  "Performance",
  "PerformanceEntry",
  "PerformanceMark",
  "PerformanceMeasure",
  // Standard ECMAScript built-ins.
  "Object",
  "Array",
  "Function",
  "Boolean",
  "Symbol",
  "Error",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError",
  "AggregateError",
  "Number",
  "BigInt",
  "Math",
  "Date",
  "String",
  "RegExp",
  "JSON",
  "Promise",
  "Proxy",
  "Reflect",
  "Map",
  "Set",
  "WeakMap",
  "WeakSet",
  "WeakRef",
  "FinalizationRegistry",
  "ArrayBuffer",
  "SharedArrayBuffer",
  "DataView",
  "Int8Array",
  "Uint8Array",
  "Uint8ClampedArray",
  "Int16Array",
  "Uint16Array",
  "Int32Array",
  "Uint32Array",
  "Float32Array",
  "Float64Array",
  "BigInt64Array",
  "BigUint64Array",
  "globalThis",
  "undefined",
  "NaN",
  "Infinity",
  "parseInt",
  "parseFloat",
  "isNaN",
  "isFinite",
  "encodeURIComponent",
  "decodeURIComponent",
  "encodeURI",
  "decodeURI"
]), ie = () => {
  const s = self;
  for (const e of Object.getOwnPropertyNames(s))
    if (!ne.has(e))
      try {
        delete s[e];
      } catch {
      }
};
ie();
const oe = (s, e) => {
  const t = [];
  for (const r of Object.keys(s)) {
    const o = s[r];
    se(o) && t.push(o.subscribe(() => e()));
  }
  return () => {
    for (const r of t)
      r();
  };
}, ae = (s, e) => new Proxy(
  { payload: e },
  {
    get(t, r) {
      if (typeof r != "string")
        return;
      if (r in t)
        return t[r];
      const o = s[r];
      return typeof o == "function" ? o.bind(s) : o;
    },
    has(t, r) {
      return typeof r != "string" ? !1 : r in t || r in s;
    }
  }
), W = "{{ASSETS}}", le = /\{\{pack-install-path\}\}\/([^"')\s]+)/g, T = (s, e) => {
  const t = e.trim().replace(/^\.\/+/, "").replace(/^\/+/, "");
  return !s || !t ? e : `${s.replace(/\/+$/, "")}/${t}`;
}, U = (s, e) => {
  if (!e)
    return s;
  let t = s;
  return t.includes(W) && (t = t.replaceAll(W, e)), t.replace(le, (r, o) => T(e, o));
};
class ce {
  constructor(e, t) {
    this.rpc = e, this.selector = t;
  }
  setText(e) {
    this.rpc.emit("dom.setText", { selector: this.selector, text: e });
  }
  setAttribute(e, t) {
    this.rpc.emit("dom.setAttribute", { selector: this.selector, name: e, value: t });
  }
  removeAttribute(e) {
    this.rpc.emit("dom.removeAttribute", { selector: this.selector, name: e });
  }
  setStyle(e, t) {
    this.rpc.emit("dom.setStyle", { selector: this.selector, property: e, value: t });
  }
  addClass(...e) {
    this.rpc.emit("dom.addClass", { selector: this.selector, names: e });
  }
  removeClass(...e) {
    this.rpc.emit("dom.removeClass", { selector: this.selector, names: e });
  }
  toggleClass(e, t) {
    this.rpc.emit("dom.toggleClass", { selector: this.selector, name: e, on: t });
  }
  async getRect() {
    return this.rpc.call("dom.getRect", { selector: this.selector });
  }
}
let de = class {
  get config() {
    return this._getConfig();
  }
  /** The full payload the host mounted this widget with (id, name,
   * directory, configuredWidgetId, config) -- most packs only need
   * `config`, but this is available for cases that need the widget's own
   * identity, e.g. distinguishing which manifest entry a shared bundle is
   * running as. */
  get payload() {
    return this._getPayload();
  }
  on(e, t, r) {
    return this._onRegister(e, t, r);
  }
  /** Pushed by the host's real ResizeObserver on the mount element -- a
   * worker can't do a synchronous getBoundingClientRect() read cheaply
   * (every read would be a round-trip), so this is push, not pull. */
  onResize(e) {
    return this._onResizeRegister(e);
  }
  /** Internal: called once by createWidgetClass() right after construction. */
  _attach(e) {
    this.dom = e.dom, this.assets = e.assets, this.network = e.network, this.media = e.media, this.audio = e.audio, this.metrics = e.metrics, this.storage = e.storage, this.permissions = e.permissions, this.app = e.app, this._getConfig = e.getConfig, this._getPayload = e.getPayload, this._onRegister = e.onRegister, this._onResizeRegister = e.onResizeRegister;
  }
};
const ge = (s, e) => {
  const t = Z();
  let r = null, o = {}, c = {}, d = "", E = [], P = [], p = !1, h = !1, D = () => {
  };
  const y = /* @__PURE__ */ new Map();
  let C = null;
  const N = (n, i, a) => {
    let g = y.get(n);
    g || (g = /* @__PURE__ */ new Map(), y.set(n, g));
    let u = g.get(i);
    return u || (u = /* @__PURE__ */ new Set(), g.set(i, u), t.emit("on.register", { eventName: n, selector: i })), u.add(a), C ??= t.subscribe("dom-event", (k) => {
      const f = k, b = y.get(f.eventName)?.get(f.selector);
      if (b)
        for (const X of [...b])
          X(f);
    }), () => {
      u?.delete(a);
    };
  }, v = /* @__PURE__ */ new Set();
  let z = null;
  const q = (n) => (v.add(n), z ??= t.subscribe("resize", (i) => {
    const a = i;
    for (const g of [...v])
      g(a);
  }), () => {
    v.delete(n);
  }), H = {
    fetch: (n) => t.call("network.fetch", { url: n }),
    fetchAsDataUrl: (n) => t.call("network.fetchAsDataUrl", { url: n }),
    checkIframeEmbeddable: (n) => t.call("app.checkIframeEmbeddable", { url: n }),
    request: (n, i) => t.call("network.request", {
      url: n,
      method: i?.method ?? "GET",
      headers: i?.headers,
      body: i?.body
    })
  }, j = {
    get: (n) => t.call("storage.get", { key: n }),
    set: (n, i) => t.call("storage.set", { key: n, value: i }),
    remove: (n) => t.call("storage.remove", { key: n })
  }, w = /* @__PURE__ */ new Map();
  let _ = null;
  const O = {
    playHls: (n) => t.call("media.playHls", { url: n }),
    stop: () => t.call("media.stop"),
    setVolume: (n) => t.call("media.setVolume", { volume: n }),
    setMuted: (n) => t.call("media.setMuted", { muted: n }),
    on: (n, i) => {
      let a = w.get(n);
      return a || (a = /* @__PURE__ */ new Set(), w.set(n, a)), a.add(i), _ ??= t.subscribe("media-event", (g) => {
        const { eventName: u, detail: k } = g, f = w.get(u);
        if (f)
          for (const b of [...f])
            b(k);
      }), () => {
        a?.delete(i);
      };
    }
  }, F = {
    listDevices: (n) => t.call("audio.listDevices", { vendor: n }),
    setVolume: (n, i, a) => t.call("audio.setVolume", { vendor: n, deviceId: i, volumePercent: a }),
    setMuted: (n, i, a) => t.call("audio.setMuted", { vendor: n, deviceId: i, muted: a })
  };
  let M = null, m = null;
  const V = {
    subscribe: (n, i) => (m = i, M ??= t.subscribe("metrics-update", (a) => {
      m?.(a);
    }), t.call("metrics.subscribe", { intervalMs: n }), () => {
      m = null, t.call("metrics.unsubscribe").catch(() => {
      });
    })
  }, B = {
    has: (n) => E.includes(n),
    get requested() {
      return P;
    }
  }, $ = {
    setLoading: (n) => t.emit("app.setLoading", { loading: n }),
    focusView: () => t.call("app.focusView"),
    setRequireFocus: (n) => t.call("app.setRequireFocus", { required: n }),
    isViewFocused: () => t.call("app.isViewFocused"),
    switchView: (n) => t.call("app.switchView", { viewNumber: n })
  }, G = {
    query: (n) => new ce(t, n)
  }, K = {
    resolve: (n) => T(d, n)
  }, x = () => {
    if (p = !1, !r || h)
      return;
    const n = ae(r, o), i = U(te(e.template, n), d), a = U(e.styles, d);
    t.emit("render", { html: i, styles: a }), r.afterRender?.();
  }, J = () => {
    p || h || (p = !0, queueMicrotask(() => {
      !h && p && x();
    }));
  };
  t.subscribe("init", (n) => {
    const i = n;
    o = i.payload ?? {}, c = i.config ?? {}, d = i.assetsBaseUrl ?? "", E = i.grantedPermissions ?? [], P = i.requestedPermissions ?? [], r = new s(), r._attach({
      dom: G,
      assets: K,
      network: H,
      media: O,
      audio: F,
      metrics: V,
      storage: j,
      permissions: B,
      app: $,
      getConfig: () => c,
      getPayload: () => o,
      onRegister: N,
      onResizeRegister: q
    }), D = oe(r, J), r.onInit?.(), x();
  }), t.subscribe("payload-update", (n) => {
    const i = n;
    o = i.payload ?? {}, c = i.config ?? {}, r?.onUpdate?.(o), x();
  }), t.subscribe("destroy", () => {
    h = !0, p = !1, D(), C?.(), z?.(), _?.(), M?.(), m && (m = null, t.call("metrics.unsubscribe").catch(() => {
    })), r?.onDestroy?.();
  }), t.emit("ready");
};
let ue = class extends de {
  constructor() {
    super(...arguments), this.liveSignal = re(!1), this.timer = null;
  }
  onInit() {
    this.timer = setInterval(() => {
      this.liveSignal.update((e) => !e);
    }, 2e3), console.info("[DisplayDuck Example] signal demo initialized", {
      config: this.config
    });
  }
  onDestroy() {
    this.timer !== null && (clearInterval(this.timer), this.timer = null);
  }
};
const l = (s, e) => e in s ? s : globalThis, fe = [
  { type: "text", value: `<div class="widget">
  <div class="title">
    <div class="image">
      <img src="` },
  { type: "text", value: "{{ASSETS}}" },
  { type: "text", value: `/img/logo.png" alt="DisplayDuck Logo" />
    </div>
    <div class="text">
      <p class="eyebrow">DisplayDuck Example pack</p>
      <h1>Simple Playground</h1>
    </div>
  </div>

  <div class="content">
    <section class="card">
        <div class="metric-list">
        <div class="metric">
          <span>
            Live signal:
          </span>
          <strong>
            <div class="signals">
              <div class="signal-state ` },
  { type: "expr", source: "liveSignal() ? 'on' : 'off'", run: (s) => l(s, "liveSignal").liveSignal() ? "on" : "off" },
  { type: "text", value: `">
                <span class="signal-indicator"></span>
              </div>
              <div class="signal-state inverse ` },
  { type: "expr", source: "liveSignal() ? 'on' : 'off'", run: (s) => l(s, "liveSignal").liveSignal() ? "on" : "off" },
  { type: "text", value: `">
                <span class="signal-indicator"></span>
              </div>
            </div>
          </strong>
        </div>
        <div class="metric">
          <span>Widget has network access:</span>
          <strong>` },
  { type: "expr", source: "config['permission:network'] === true ? 'true' : 'false'", run: (s) => l(s, "config").config["permission:network"] === !0 ? "true" : "false" },
  { type: "text", value: `</strong>
        </div>
        <div class="metric">
          <span>Widget can ask focus?:</span>
          <strong>` },
  { type: "expr", source: "config['permission:focus'] === true ? 'true' : 'false'", run: (s) => l(s, "config").config["permission:focus"] === !0 ? "true" : "false" },
  { type: "text", value: `</strong>
        </div>
        <div class="metric">
          <span>Widget example boolean:</span>
          <strong>` },
  { type: "expr", source: "config.exampleBoolean === true ? 'true' : 'false'", run: (s) => l(s, "config").config.exampleBoolean === !0 ? "true" : "false" },
  { type: "text", value: `</strong>
        </div>
        <div class="metric">
          <span>Widget example color:</span>
          <strong><span class="color-block" style="--selected-color: ` },
  { type: "expr", source: "config.exampleColorPicker || '#ffffff'", run: (s) => l(s, "config").config.exampleColorPicker || "#ffffff" },
  { type: "text", value: `"></span></strong>
        </div>
        <div class="metric">
          <span>Widget example number:</span>
          <strong>` },
  { type: "expr", source: "config.exampleNumber ?? '--'", run: (s) => l(s, "config").config.exampleNumber ?? "--" },
  { type: "text", value: `</strong>
        </div>
        <div class="metric">
          <span>Widget example number:</span>
          <strong>` },
  { type: "expr", source: "config.exampleNumber ?? '--'", run: (s) => l(s, "config").config.exampleNumber ?? "--" },
  { type: "text", value: `</strong>
        </div>
        <div class="metric">
          <span>Widget dropdown value:</span>
          <strong>` },
  { type: "expr", source: "config.exampleDropdown ?? '--'", run: (s) => l(s, "config").config.exampleDropdown ?? "--" },
  { type: "text", value: `</strong>
        </div>
        <div class="metric">
          <span>Widget name from picker:</span>
          <strong>` },
  { type: "expr", source: "config.exampleWidgetPicker ?? '--'", run: (s) => l(s, "config").config.exampleWidgetPicker ?? "--" },
  { type: "text", value: `</strong>
        </div>
      </div>
    </section>
  </div>
</div>
` }
], pe = ".widget{--accent: var(--color-primary);height:calc(var(--host-height) - .5em);width:calc(var(--host-width) - .5em);color:var(--color-text);font-size:clamp(.5em,var(--host-width) / 40,1em);border:1px solid color-mix(in srgb,var(--accent) 70%,transparent);border-radius:.75em;box-sizing:border-box;overflow:auto;background:linear-gradient(135deg,#ffffff14,#ffffff04)}.widget.theme-ocean{--accent: #28b8d8}.widget.theme-sunset{--accent: #ff795f}.widget .title{display:flex;align-items:center;gap:.75em;padding:.8em 1em;border-bottom:1px solid rgba(255,255,255,.12)}.widget .title .image{display:flex;flex:0 0 2.5em;height:2.5em;padding:.35em;border-radius:.6em;background:color-mix(in srgb,var(--accent) 22%,transparent)}.widget .title .image img{width:100%;height:auto;object-fit:contain}.widget .title .text{min-width:0;flex:1}.widget .title .text h1,.widget .title .text p{margin:0}.widget .title .text h1{font-size:1.35em}.widget .title .text .eyebrow{margin-bottom:.15em}.widget .title .status{display:flex;align-items:center;gap:.35em;margin-top:.25em;color:#ffffff9e;font-size:.72em;letter-spacing:.08em;font-weight:700}.widget .title .status.is-running{color:#7ee6ad}.widget .title .status .status-dot{width:.55em;height:.55em;border-radius:50%;background:currentColor}.widget .eyebrow{color:var(--accent);font-size:.7em;font-weight:800;letter-spacing:.12em;text-transform:uppercase}.widget h2{margin:.2em 0 0;font-size:1.05em}.widget .content{padding:1em}.widget .card{padding:1em;border:1px solid rgba(255,255,255,.1);border-radius:.65em;background:#00000021}.widget .card-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:1em}.widget .value-pill{flex:0 0 auto;border-radius:99em;padding:.35em .6em;background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent);font-size:.75em;font-weight:700}.widget .metric{display:flex;justify-content:space-between;gap:1em;color:#ffffffad;font-size:.8em}.widget .metric strong{color:var(--color-text)}.widget .metric .color-block{--selected-color: black;display:inline-block;height:1em;aspect-ratio:2/1;background:var(--selected-color)}.widget .last-action,.widget .hint{margin:1em 0 0;color:#ffffff94;font-size:.8em}.widget .metric-list,.widget .config-list{display:flex;flex-wrap:wrap}.widget .metric{flex:48%;padding-left:1%;padding-right:1%;padding-bottom:.55em;border-bottom:1px solid rgba(255,255,255,.08)}.widget .metric:last-child{border:0;padding-bottom:0}.widget .signals{display:flex}.widget .signals .signal-state{display:flex;align-items:center;font-size:1.1em}.widget .signals .signal-state.on{color:#7ee6ad}.widget .signals .signal-state.off,.widget .signals .signal-state.inverse.on{color:#ffffffa6}.widget .signals .signal-state.inverse.off{color:#e67e7e}.widget .signals .signal-state strong{color:inherit}.widget .signals .signal-state .signal-indicator{width:.7em;height:.7em;border-radius:50%;background:currentColor;box-shadow:0 0 .7em currentColor}.widget .signals .signal-state .signal-indicator:first-child{margin-right:.5em}.widget .detail-banner{margin-top:1em;padding:.65em;border-left:3px solid var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent);font-size:.82em}.widget .key-value{display:flex;justify-content:space-between;gap:1em;padding-bottom:.5em;border-bottom:1px solid rgba(255,255,255,.08)}.widget .key-value .key{color:#fff9}.widget .key-value .value{overflow-wrap:anywhere;text-align:right}.widget code{border-radius:.25em;padding:.1em .25em;background:#00000040;color:var(--accent)}", L = ge(ue, { template: fe, styles: pe }), me = L, ye = { DisplayDuckWidget: L, Widget: me };
export {
  L as DisplayDuckWidget,
  me as Widget,
  ye as default
};
