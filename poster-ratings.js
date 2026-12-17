/*!
# Third-party notices

## robot3 1.4.0

BSD 2-Clause License

Copyright (c) 2019, Matthew Phillips
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

## @preact/signals-core 1.15.0

The MIT License (MIT)

Copyright (c) 2022-present Preact Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## @tanstack/query-core 5.108.7

MIT License

Copyright (c) 2021-present Tanner Linsley

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## p-queue 10.0.0

MIT License

Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## limiter 4.1.0

Copyright (C) 2011-2021 by John Hurliman

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

## abort-controller 3.0.0

MIT License

Copyright (c) 2017 Toru Nagashima

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## event-target-shim 5.0.1

The MIT License (MIT)

Copyright (c) 2015 Toru Nagashima

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
((AbortController)=>{
(() => {
  var b = /* @__PURE__ */ ((z) => typeof require < "u" ? require : typeof Proxy < "u" ? new Proxy(z, {
    get: (Y, X) => (typeof require < "u" ? require : Y)[X]
  }) : z)(function(z) {
    if (typeof require < "u")
      return require.apply(this, arguments);
    throw Error('Dynamic require of "' + z + '" is not supported');
  });
  // node_modules/@tanstack/query-core/build/modern/subscribable.js
  var s = class {
    constructor() {
      this.listeners = /* @__PURE__ */ new Set, this.subscribe = this.subscribe.bind(this);
    }
    subscribe(z) {
      return this.listeners.add(z), this.onSubscribe(), () => {
        this.listeners.delete(z), this.onUnsubscribe();
      };
    }
    hasListeners() {
      return this.listeners.size > 0;
    }
    onSubscribe() {}
    onUnsubscribe() {}
  };

  // node_modules/@tanstack/query-core/build/modern/focusManager.js
  var n0 = class extends s {
    #z;
    #Y;
    #X;
    constructor() {
      super();
      this.#X = (z) => {
        if (typeof window < "u" && window.addEventListener) {
          let Y = () => z();
          return window.addEventListener("visibilitychange", Y, !1), () => {
            window.removeEventListener("visibilitychange", Y);
          };
        }
      };
    }
    onSubscribe() {
      if (!this.#Y)
        this.setEventListener(this.#X);
    }
    onUnsubscribe() {
      if (!this.hasListeners())
        this.#Y?.(), this.#Y = void 0;
    }
    setEventListener(z) {
      this.#X = z, this.#Y?.(), this.#Y = z((Y) => {
        if (typeof Y === "boolean")
          this.setFocused(Y);
        else
          this.onFocus();
      });
    }
    setFocused(z) {
      if (this.#z !== z)
        this.#z = z, this.onFocus();
    }
    onFocus() {
      let z = this.isFocused();
      this.listeners.forEach((Y) => {
        Y(z);
      });
    }
    isFocused() {
      if (typeof this.#z === "boolean")
        return this.#z;
      return globalThis.document?.visibilityState !== "hidden";
    }
  }, pz = new n0;

  // node_modules/@tanstack/query-core/build/modern/timeoutManager.js
  var o0 = {
    setTimeout: (z, Y) => setTimeout(z, Y),
    clearTimeout: (z) => clearTimeout(z),
    setInterval: (z, Y) => setInterval(z, Y),
    clearInterval: (z) => clearInterval(z)
  }, s0 = class {
    #z = o0;
    #Y = !1;
    setTimeoutProvider(z) {
      this.#z = z;
    }
    setTimeout(z, Y) {
      return this.#z.setTimeout(z, Y);
    }
    clearTimeout(z) {
      this.#z.clearTimeout(z);
    }
    setInterval(z, Y) {
      return this.#z.setInterval(z, Y);
    }
    clearInterval(z) {
      this.#z.clearInterval(z);
    }
  }, Mz = new s0;
  function NX(z) {
    setTimeout(z, 0);
  }

  // node_modules/@tanstack/query-core/build/modern/notifyManager.js
  var i0 = NX;
  function a0() {
    let z = [], Y = 0, X = (N) => {
      N();
    }, Z = (N) => {
      N();
    }, $ = i0, G = (N) => {
      if (Y)
        z.push(N);
      else
        $(() => {
          X(N);
        });
    }, J = () => {
      let N = z;
      if (z = [], N.length)
        $(() => {
          Z(() => {
            N.forEach((W) => {
              X(W);
            });
          });
        });
    };
    return {
      batch: (N) => {
        let W;
        Y++;
        try {
          W = N();
        } finally {
          if (Y--, !Y)
            J();
        }
        return W;
      },
      batchCalls: (N) => {
        return (...W) => {
          G(() => {
            N(...W);
          });
        };
      },
      schedule: G,
      setNotifyFunction: (N) => {
        X = N;
      },
      setBatchNotifyFunction: (N) => {
        Z = N;
      },
      setScheduler: (N) => {
        $ = N;
      }
    };
  }
  var C = a0();

  // node_modules/@tanstack/query-core/build/modern/utils.js
  var PY = typeof window > "u" || "Deno" in globalThis;
  function w() {}
  function VX(z, Y) {
    return typeof z === "function" ? z(Y) : z;
  }
  function BX(z) {
    return typeof z === "number" && z >= 0 && z !== 1 / 0;
  }
  function UX(z, Y) {
    return Math.max(z + (Y || 0) - Date.now(), 0);
  }
  function e(z, Y) {
    return typeof z === "function" ? z(Y) : z;
  }
  function dz(z, Y) {
    let { type: X = "all", exact: Z, fetchStatus: $, predicate: G, queryKey: J, stale: N } = z;
    if (J) {
      if (Z) {
        if (Y.queryHash !== Tz(J, Y.options))
          return !1;
      } else if (!i(Y.queryKey, J))
        return !1;
    }
    if (X !== "all") {
      let W = Y.isActive();
      if (X === "active" && !W)
        return !1;
      if (X === "inactive" && W)
        return !1;
    }
    if (typeof N === "boolean" && Y.isStale() !== N)
      return !1;
    if ($ && $ !== Y.state.fetchStatus)
      return !1;
    if (G && !G(Y))
      return !1;
    return !0;
  }
  function lz(z, Y) {
    let { exact: X, status: Z, predicate: $, mutationKey: G } = z;
    if (G) {
      if (!Y.options.mutationKey)
        return !1;
      if (X) {
        if (g(Y.options.mutationKey) !== g(G))
          return !1;
      } else if (!i(Y.options.mutationKey, G))
        return !1;
    }
    if (Z && Y.state.status !== Z)
      return !1;
    if ($ && !$(Y))
      return !1;
    return !0;
  }
  function Tz(z, Y) {
    return (Y?.queryKeyHashFn || g)(z);
  }
  function g(z) {
    return JSON.stringify(z, (Y, X) => _Y(X) ? Object.keys(X).sort().reduce((Z, $) => {
      return Z[$] = X[$], Z;
    }, {}) : X);
  }
  function i(z, Y) {
    if (z === Y)
      return !0;
    if (typeof z !== typeof Y)
      return !1;
    if (z && Y && typeof z === "object" && typeof Y === "object") {
      if (Array.isArray(z) !== Array.isArray(Y))
        return !1;
      if (Array.isArray(z) && Array.isArray(Y)) {
        if (Y.length > z.length)
          return !1;
        for (let Z = 0;Z < Y.length; Z++)
          if (!i(z[Z], Y[Z]))
            return !1;
        return !0;
      }
      let X = Object.keys(Y);
      for (let Z of X)
        if (!i(z[Z], Y[Z]))
          return !1;
      return !0;
    }
    return !1;
  }
  var r0 = Object.prototype.hasOwnProperty;
  function FY(z, Y, X = 0) {
    if (z === Y)
      return z;
    if (X > 500)
      return Y;
    let Z = WX(z) && WX(Y);
    if (!Z && !(_Y(z) && _Y(Y)))
      return Y;
    let $ = (Z ? z : Object.keys(z)).length, G = Z ? Y : Object.keys(Y), J = G.length, N = Z ? Array(J) : {}, W = 0;
    for (let H = 0;H < J; H++) {
      let V = Z ? H : G[H], B = z[V], K = Y[V];
      if (B === K) {
        if (N[V] = B, Z ? H < $ : r0.call(z, V))
          W++;
        continue;
      }
      if (B === null || K === null || typeof B !== "object" || typeof K !== "object") {
        N[V] = K;
        continue;
      }
      let L = FY(B, K, X + 1);
      if (N[V] = L, L === B)
        W++;
    }
    return $ === J && W === $ ? z : N;
  }
  function WX(z) {
    return Array.isArray(z) && z.length === Object.keys(z).length;
  }
  function _Y(z) {
    if (!HX(z))
      return !1;
    let Y = Object.getPrototypeOf(z), X = Y?.constructor;
    if (X === void 0)
      return !0;
    if (typeof X !== "function")
      return !1;
    let Z = X.prototype;
    if (!HX(Z))
      return !1;
    if (!Z.hasOwnProperty("isPrototypeOf"))
      return !1;
    if (Y !== Object.prototype)
      return !1;
    return !0;
  }
  function HX(z) {
    return Object.prototype.toString.call(z) === "[object Object]";
  }
  function AX(z) {
    return new Promise((Y) => {
      Mz.setTimeout(Y, z);
    });
  }
  function QX(z, Y, X) {
    if (typeof X.structuralSharing === "function")
      return X.structuralSharing(z, Y);
    else if (X.structuralSharing !== !1)
      return FY(z, Y);
    return Y;
  }
  function IY(z, Y, X, Z) {
    let $ = Z ? [Y, ...z] : [...z, Y];
    if (X && $.length > X)
      return Z ? $.slice(0, X) : $.slice(-X);
    return $;
  }
  var Hz = Symbol();
  function uz(z, Y) {
    if (!z.queryFn && Y?.initialPromise)
      return () => Y.initialPromise;
    if (!z.queryFn || z.queryFn === Hz)
      return () => Promise.reject(/* @__PURE__ */ Error(`Missing queryFn: '${z.queryHash}'`));
    return z.queryFn;
  }
  var xz = Symbol();
  function EX(z, Y, X, Z) {
    let $ = !1, G;
    return Object.defineProperties(z, {
      [xz]: { value: Z },
      signal: {
        enumerable: !0,
        get: () => {
          if (G ??= Y(), $)
            return G;
          if ($ = !0, G.aborted)
            X();
          else
            G.addEventListener("abort", X, { once: !0 });
          return G;
        }
      }
    }), z;
  }

  // node_modules/@tanstack/query-core/build/modern/environmentManager.js
  var t0 = () => PY, cz = () => t0();

  // node_modules/@tanstack/query-core/build/modern/removable.js
  var nz = class {
    #z;
    destroy() {
      this.clearGcTimeout();
    }
    scheduleGc() {
      if (this.clearGcTimeout(), BX(this.gcTime))
        this.#z = Mz.setTimeout(() => {
          this.optionalRemove();
        }, this.gcTime);
    }
    updateGcTime(z) {
      this.gcTime = Math.max(this.gcTime || 0, z ?? (cz() ? 1 / 0 : 300000));
    }
    clearGcTimeout() {
      if (this.#z !== void 0)
        Mz.clearTimeout(this.#z), this.#z = void 0;
    }
  };

  // node_modules/@tanstack/query-core/build/modern/onlineManager.js
  var e0 = class extends s {
    #z = !0;
    #Y;
    #X;
    constructor() {
      super();
      this.#X = (z) => {
        if (typeof window < "u" && window.addEventListener) {
          let Y = () => z(!0), X = () => z(!1);
          return window.addEventListener("online", Y, !1), window.addEventListener("offline", X, !1), () => {
            window.removeEventListener("online", Y), window.removeEventListener("offline", X);
          };
        }
      };
    }
    onSubscribe() {
      if (!this.#Y)
        this.setEventListener(this.#X);
    }
    onUnsubscribe() {
      if (!this.hasListeners())
        this.#Y?.(), this.#Y = void 0;
    }
    setEventListener(z) {
      this.#X = z, this.#Y?.(), this.#Y = z(this.setOnline.bind(this));
    }
    setOnline(z) {
      if (this.#z !== z)
        this.#z = z, this.listeners.forEach((Y) => {
          Y(z);
        });
    }
    isOnline() {
      return this.#z;
    }
  }, Vz = new e0;

  // node_modules/@tanstack/query-core/build/modern/retryer.js
  function z6(z) {
    return Math.min(1000 * 2 ** z, 30000);
  }
  function RY(z) {
    return (z ?? "online") === "online" ? Vz.isOnline() : !0;
  }
  var Bz = class extends Error {
    constructor(z) {
      super("CancelledError");
      this.revert = z?.revert, this.silent = z?.silent;
    }
  };
  function jY(z) {
    return z instanceof Bz;
  }
  function oz(z) {
    let Y = !1, X = 0, Z, $ = "pending", G, J, N = new Promise((_, Q) => {
      G = _, J = Q;
    });
    N.catch(w);
    let W = () => $ !== "pending", H = (_) => {
      if (!W()) {
        let Q = new Bz(_);
        U(Q), z.onCancel?.(Q);
      }
    }, V = () => {
      Y = !0;
    }, B = () => {
      Y = !1;
    }, K = () => pz.isFocused() && (z.networkMode === "always" || Vz.isOnline()) && z.canRun(), L = () => RY(z.networkMode) && z.canRun(), E = (_) => {
      if (!W())
        Z?.(), $ = "resolved", G(_);
    }, U = (_) => {
      if (!W())
        Z?.(), $ = "rejected", J(_);
    }, O = (_) => {
      return new Promise((Q) => {
        Z = (P) => {
          if (W() || _())
            Q(P);
        }, z.onPause?.();
      }).then(() => {
        if (Z = void 0, !W())
          z.onContinue?.();
      });
    }, A = () => {
      if (W())
        return;
      let _, Q = X === 0 ? z.initialPromise : void 0;
      try {
        _ = Q ?? z.fn();
      } catch (P) {
        _ = Promise.reject(P);
      }
      Promise.resolve(_).then(E).catch((P) => {
        if (W())
          return;
        let F = z.retry ?? (cz() ? 0 : 3), R = z.retryDelay ?? z6, f = typeof R === "function" ? R(X, P) : R, q = F === !0 || typeof F === "number" && X < F || typeof F === "function" && F(X, P);
        if (Y || !q) {
          U(P);
          return;
        }
        X++, z.onFail?.(X, P), AX(f).then(() => {
          return W() || K() ? void 0 : O(K);
        }).then(() => {
          if (Y)
            U(P);
          else
            A();
        });
      });
    };
    return {
      promise: N,
      status: () => $,
      cancel: H,
      continue: () => {
        return Z?.(), N;
      },
      cancelRetry: V,
      continueRetry: B,
      canStart: L,
      start: () => {
        if (L())
          A();
        else
          O(L).then(A);
        return N;
      }
    };
  }

  // node_modules/@tanstack/query-core/build/modern/mutation.js
  var DX = class extends nz {
    #z;
    #Y;
    #X;
    #Z;
    constructor(z) {
      super();
      this.#z = z.client, this.mutationId = z.mutationId, this.#X = z.mutationCache, this.#Y = [], this.state = z.state || Y6(), this.setOptions(z.options), this.scheduleGc();
    }
    setOptions(z) {
      this.options = z, this.updateGcTime(this.options.gcTime);
    }
    get meta() {
      return this.options.meta;
    }
    addObserver(z) {
      if (!this.#Y.includes(z))
        this.#Y.push(z), this.clearGcTimeout(), this.#X.notify({
          type: "observerAdded",
          mutation: this,
          observer: z
        });
    }
    removeObserver(z) {
      if (this.#Y = this.#Y.filter((Y) => Y !== z), this.#X.has(this))
        this.scheduleGc();
      this.#X.notify({
        type: "observerRemoved",
        mutation: this,
        observer: z
      });
    }
    optionalRemove() {
      if (!this.#Y.length)
        if (this.state.status === "pending")
          this.scheduleGc();
        else
          this.#X.remove(this);
    }
    continue() {
      return this.#Z?.continue() ?? (this.state.status === "pending" ? this.execute(this.state.variables) : Promise.resolve());
    }
    async execute(z) {
      let Y = () => {
        this.#J({ type: "continue" });
      }, X = {
        client: this.#z,
        meta: this.options.meta,
        mutationKey: this.options.mutationKey
      }, Z = this.#Z = oz({
        fn: () => {
          if (!this.options.mutationFn)
            return Promise.reject(/* @__PURE__ */ Error("No mutationFn found"));
          return this.options.mutationFn(z, X);
        },
        onFail: (J, N) => {
          this.#J({
            type: "failed",
            failureCount: J,
            error: N
          });
        },
        onPause: () => {
          this.#J({ type: "pause" });
        },
        onContinue: Y,
        retry: this.options.retry ?? 0,
        retryDelay: this.options.retryDelay,
        networkMode: this.options.networkMode,
        canRun: () => this.#X.canRun(this)
      }), $ = this.state.status === "pending", G = !Z.canStart();
      try {
        if ($)
          Y();
        else {
          if (this.#J({
            type: "pending",
            variables: z,
            isPaused: G
          }), this.#X.config.onMutate)
            await this.#X.config.onMutate(z, this, X);
          let N = await this.options.onMutate?.(z, X);
          if (N !== this.state.context)
            this.#J({
              type: "pending",
              context: N,
              variables: z,
              isPaused: G
            });
        }
        if (this.state.isPaused && Z.canStart())
          Y();
        let J = await Z.start();
        return await this.#X.config.onSuccess?.(J, z, this.state.context, this, X), await this.options.onSuccess?.(J, z, this.state.context, X), await this.#X.config.onSettled?.(J, null, this.state.variables, this.state.context, this, X), await this.options.onSettled?.(J, null, z, this.state.context, X), this.#J({
          type: "success",
          data: J
        }), J;
      } catch (J) {
        try {
          await this.#X.config.onError?.(J, z, this.state.context, this, X);
        } catch (N) {
          Promise.reject(N);
        }
        try {
          await this.options.onError?.(J, z, this.state.context, X);
        } catch (N) {
          Promise.reject(N);
        }
        try {
          await this.#X.config.onSettled?.(void 0, J, this.state.variables, this.state.context, this, X);
        } catch (N) {
          Promise.reject(N);
        }
        try {
          await this.options.onSettled?.(void 0, J, z, this.state.context, X);
        } catch (N) {
          Promise.reject(N);
        }
        throw this.#J({
          type: "error",
          error: J
        }), J;
      } finally {
        if (this.#Z === Z)
          this.#Z = void 0;
        this.#X.runNext(this);
      }
    }
    #J(z) {
      let Y = (X) => {
        switch (z.type) {
          case "failed":
            return {
              ...X,
              failureCount: z.failureCount,
              failureReason: z.error
            };
          case "pause":
            return {
              ...X,
              isPaused: !0
            };
          case "continue":
            return {
              ...X,
              isPaused: !1
            };
          case "pending":
            return {
              ...X,
              context: z.context,
              data: void 0,
              failureCount: 0,
              failureReason: null,
              error: null,
              isPaused: z.isPaused,
              status: "pending",
              variables: z.variables,
              submittedAt: Date.now()
            };
          case "success":
            return {
              ...X,
              data: z.data,
              failureCount: 0,
              failureReason: null,
              error: null,
              status: "success",
              isPaused: !1
            };
          case "error":
            return {
              ...X,
              data: void 0,
              error: z.error,
              failureCount: X.failureCount + 1,
              failureReason: z.error,
              isPaused: !1,
              status: "error"
            };
        }
      };
      this.state = Y(this.state), C.batch(() => {
        this.#Y.forEach((X) => {
          X.onMutationUpdate(z);
        }), this.#X.notify({
          mutation: this,
          type: "updated",
          action: z
        });
      });
    }
  };
  function Y6() {
    return {
      context: void 0,
      data: void 0,
      error: null,
      failureCount: 0,
      failureReason: null,
      isPaused: !1,
      status: "idle",
      variables: void 0,
      submittedAt: 0
    };
  }

  // node_modules/@tanstack/query-core/build/modern/mutationCache.js
  var KX = class extends s {
    #z;
    #Y;
    #X;
    constructor(z = {}) {
      super();
      this.config = z, this.#z = /* @__PURE__ */ new Set, this.#Y = /* @__PURE__ */ new Map, this.#X = 0;
    }
    build(z, Y, X) {
      let Z = new DX({
        client: z,
        mutationCache: this,
        mutationId: ++this.#X,
        options: z.defaultMutationOptions(Y),
        state: X
      });
      return this.add(Z), Z;
    }
    add(z) {
      this.#z.add(z);
      let Y = sz(z);
      if (typeof Y === "string") {
        let X = this.#Y.get(Y);
        if (X)
          X.push(z);
        else
          this.#Y.set(Y, [z]);
      }
      this.notify({
        type: "added",
        mutation: z
      });
    }
    remove(z) {
      if (this.#z.delete(z)) {
        z.destroy();
        let Y = sz(z);
        if (typeof Y === "string") {
          let X = this.#Y.get(Y);
          if (X) {
            if (X.length > 1) {
              let Z = X.indexOf(z);
              if (Z !== -1)
                X.splice(Z, 1);
            } else if (X[0] === z)
              this.#Y.delete(Y);
          }
        }
      }
      this.notify({
        type: "removed",
        mutation: z
      });
    }
    has(z) {
      return this.#z.has(z);
    }
    canRun(z) {
      let Y = sz(z);
      if (typeof Y === "string") {
        let X = this.#Y.get(Y)?.find((Z) => Z.state.status === "pending");
        return !X || X === z;
      } else
        return !0;
    }
    runNext(z) {
      let Y = sz(z);
      if (typeof Y === "string")
        return this.#Y.get(Y)?.find((X) => X !== z && X.state.isPaused)?.continue() ?? Promise.resolve();
      else
        return Promise.resolve();
    }
    clear() {
      C.batch(() => {
        let z = this.getAll();
        this.#z.clear(), this.#Y.clear(), z.forEach((Y) => Y.destroy()), z.forEach((Y) => {
          this.notify({
            type: "removed",
            mutation: Y
          });
        });
      });
    }
    getAll() {
      return Array.from(this.#z);
    }
    find(z) {
      let Y = {
        exact: !0,
        ...z
      };
      return this.getAll().find((X) => lz(Y, X));
    }
    findAll(z = {}) {
      return this.getAll().filter((Y) => lz(z, Y));
    }
    notify(z) {
      C.batch(() => {
        this.listeners.forEach((Y) => {
          Y(z);
        });
      });
    }
    resumePausedMutations() {
      let z = this.getAll().filter((Y) => Y.state.isPaused);
      return C.batch(() => Promise.all(z.map((Y) => Y.continue().catch(w))));
    }
  };
  function sz(z) {
    return z.options.scope?.id;
  }

  // node_modules/@tanstack/query-core/build/modern/infiniteQueryBehavior.js
  function OX(z) {
    return { onFetch: (Y, X) => {
      let Z = Y.options, $ = Y.fetchOptions?.meta?.fetchMore?.direction, G = Y.state.data?.pages || [], J = Y.state.data?.pageParams || [], N = {
        pages: [],
        pageParams: []
      }, W = 0, H = async () => {
        let V = !1, B = Y, K = (U) => {
          EX(U, () => Y.signal, () => V = !0, B[xz]);
        }, L = uz(Y.options, Y.fetchOptions), E = async (U, O, A) => {
          if (V)
            return Promise.reject(Y.signal.reason);
          if (O == null && U.pages.length)
            return Promise.resolve(U);
          let Q = (() => {
            let R = {
              client: Y.client,
              queryKey: Y.queryKey,
              pageParam: O,
              direction: A ? "backward" : "forward",
              meta: Y.options.meta
            };
            return K(R), R;
          })(), P = await L(Q), { maxPages: F } = Y.options;
          return {
            pages: IY(U.pages, P, F, A),
            pageParams: IY(U.pageParams, O, F, A)
          };
        };
        if ($ && G.length) {
          let U = $ === "backward", O = U ? X6 : LX, A = {
            pages: G,
            pageParams: J
          };
          N = await E(A, O(Z, A), U);
        } else {
          let U = z ?? G.length;
          do {
            let O = W === 0 ? J[0] === void 0 ? Z.initialPageParam : J[0] : LX(Z, N);
            if (W > 0 && O == null)
              break;
            N = await E(N, O), W++;
          } while (W < U);
        }
        return N;
      };
      if (Y.options.persister)
        Y.fetchFn = () => {
          return Y.options.persister?.(H, {
            client: Y.client,
            queryKey: Y.queryKey,
            meta: Y.options.meta,
            signal: Y.signal
          }, X);
        };
      else
        Y.fetchFn = H;
    } };
  }
  function LX(z, { pages: Y, pageParams: X }) {
    let Z = Y.length - 1;
    return Y.length > 0 ? z.getNextPageParam(Y[Z], Y, X[Z], X) : void 0;
  }
  function X6(z, { pages: Y, pageParams: X }) {
    return Y.length > 0 ? z.getPreviousPageParam?.(Y[0], Y, X[0], X) : void 0;
  }

  // node_modules/@tanstack/query-core/build/modern/query.js
  var FX = class extends nz {
    #z;
    #Y;
    #X;
    #Z;
    #J;
    #$;
    #W;
    #U;
    #V;
    constructor(z) {
      super();
      this.#V = !1, this.#U = z.defaultOptions, this.setOptions(z.options), this.observers = [], this.#J = z.client, this.#Z = this.#J.getQueryCache(), this.queryKey = z.queryKey, this.queryHash = z.queryHash, this.#Y = PX(this.options), this.state = z.state ?? this.#Y, this.scheduleGc();
    }
    get meta() {
      return this.options.meta;
    }
    get queryType() {
      return this.#z;
    }
    get promise() {
      return this.#$?.promise;
    }
    setOptions(z) {
      if (this.options = {
        ...this.#U,
        ...z
      }, z?._type)
        this.#z = z._type;
      if (this.updateGcTime(this.options.gcTime), this.state && this.state.data === void 0) {
        let Y = PX(this.options);
        if (Y.data !== void 0)
          this.setState(_X(Y.data, Y.dataUpdatedAt)), this.#Y = Y;
      }
    }
    optionalRemove() {
      if (!this.observers.length && this.state.fetchStatus === "idle")
        this.#Z.remove(this);
    }
    setData(z, Y) {
      let X = QX(this.state.data, z, this.options);
      return this.#N({
        data: X,
        type: "success",
        dataUpdatedAt: Y?.updatedAt,
        manual: Y?.manual
      }), X;
    }
    setState(z) {
      this.#N({
        type: "setState",
        state: z
      });
    }
    cancel(z) {
      let Y = this.#$?.promise;
      return this.#$?.cancel(z), Y ? Y.then(w).catch(w) : Promise.resolve();
    }
    destroy() {
      this.cancel({ silent: !0 }), super.destroy();
    }
    get resetState() {
      return this.#Y;
    }
    reset() {
      this.destroy(), this.setState(this.resetState);
    }
    isActive() {
      return this.observers.some((z) => e(z.options.enabled, this) !== !1);
    }
    isDisabled() {
      if (this.getObserversCount() > 0)
        return !this.isActive();
      return this.options.queryFn === Hz || !this.isFetched();
    }
    isFetched() {
      return this.state.dataUpdateCount + this.state.errorUpdateCount > 0;
    }
    isStatic() {
      if (this.state.data === void 0)
        return !1;
      if (this.getObserversCount() > 0)
        return this.observers.some((z) => e(z.options.staleTime, this) === "static");
      return !1;
    }
    isStale() {
      if (this.getObserversCount() > 0)
        return this.observers.some((z) => z.getCurrentResult().isStale);
      return this.state.data === void 0 || this.state.isInvalidated;
    }
    isStaleByTime(z = 0) {
      if (this.state.data === void 0)
        return !0;
      if (z === "static")
        return !1;
      if (this.state.isInvalidated)
        return !0;
      return !UX(this.state.dataUpdatedAt, z);
    }
    onFocus() {
      this.observers.find((z) => z.shouldFetchOnWindowFocus())?.refetch({ cancelRefetch: !1 }), this.#$?.continue();
    }
    onOnline() {
      this.observers.find((z) => z.shouldFetchOnReconnect())?.refetch({ cancelRefetch: !1 }), this.#$?.continue();
    }
    addObserver(z) {
      if (!this.observers.includes(z))
        this.observers.push(z), this.clearGcTimeout(), this.#Z.notify({
          type: "observerAdded",
          query: this,
          observer: z
        });
    }
    removeObserver(z) {
      let Y = this.observers.indexOf(z);
      if (Y !== -1) {
        if (this.observers.splice(Y, 1), !this.observers.length) {
          if (this.#$)
            if (this.#V || this.state.fetchStatus === "paused" && this.state.status === "pending")
              this.#$.cancel({ revert: !0 });
            else
              this.#$.cancelRetry();
          this.#E();
        }
        this.#Z.notify({
          type: "observerRemoved",
          query: this,
          observer: z
        });
      }
    }
    getObserversCount() {
      return this.observers.length;
    }
    invalidate() {
      if (!this.state.isInvalidated)
        this.#N({ type: "invalidate" });
    }
    async fetch(z, Y) {
      if (this.state.fetchStatus !== "idle" && this.#$?.status() !== "rejected") {
        if (this.state.data !== void 0 && Y?.cancelRefetch)
          this.cancel({ silent: !0 });
        else if (this.#$ && this.#W)
          return this.#$.continueRetry(), this.#W;
      }
      if (z)
        this.setOptions(z);
      if (!this.options.queryFn) {
        let H = this.observers.find((V) => V.options.queryFn);
        if (H)
          this.setOptions(H.options);
      }
      let X = new AbortController, Z = (H) => {
        Object.defineProperties(H, {
          [xz]: {
            value: X.signal,
            enumerable: !0
          },
          signal: {
            enumerable: !0,
            get: () => {
              return this.#V = !0, X.signal;
            }
          }
        });
      }, $ = () => {
        let H = uz(this.options, Y), B = (() => {
          let K = {
            client: this.#J,
            queryKey: this.queryKey,
            meta: this.meta
          };
          return Z(K), K;
        })();
        if (this.#V = !1, this.options.persister)
          return this.options.persister(H, B, this);
        return H(B);
      }, J = (() => {
        let H = {
          fetchOptions: Y,
          options: this.options,
          queryKey: this.queryKey,
          client: this.#J,
          state: this.state,
          fetchFn: $
        };
        return Z(H), H;
      })();
      if ((this.#z === "infinite" ? OX(this.options.pages) : this.options.behavior)?.onFetch(J, this), this.#X = this.state, this.state.fetchStatus === "idle" || this.state.fetchMeta !== J.fetchOptions?.meta)
        this.#N({
          type: "fetch",
          meta: J.fetchOptions?.meta
        });
      let N = this.#$ = oz({
        initialPromise: Y?.initialPromise,
        fn: J.fetchFn,
        onCancel: (H) => {
          if (H instanceof Bz && H.revert)
            this.setState({
              ...this.#X,
              fetchStatus: "idle"
            });
          X.abort();
        },
        onFail: (H, V) => {
          this.#N({
            type: "failed",
            failureCount: H,
            error: V
          });
        },
        onPause: () => {
          this.#N({ type: "pause" });
        },
        onContinue: () => {
          this.#N({ type: "continue" });
        },
        retry: J.options.retry,
        retryDelay: J.options.retryDelay,
        networkMode: J.options.networkMode,
        canRun: () => !0
      }), W = (async () => {
        try {
          let H = await N.promise;
          if (H === void 0)
            throw Error(`${this.queryHash} data is undefined`);
          return this.setData(H), this.#Z.config.onSuccess?.(H, this), this.#Z.config.onSettled?.(H, this.state.error, this), H;
        } catch (H) {
          if (H instanceof Bz) {
            if (H.silent) {
              if (this.#$ !== N && this.#W)
                return this.#W;
              throw H;
            } else if (H.revert) {
              if (this.state.data === void 0)
                throw H;
              return this.state.data;
            }
          }
          throw this.#N({
            type: "error",
            error: H
          }), this.#Z.config.onError?.(H, this), this.#Z.config.onSettled?.(this.state.data, H, this), H;
        } finally {
          if (this.#$ === N)
            this.#$ = void 0, this.#W = void 0;
          this.#E();
        }
      })();
      return this.#W = W, N.start(), W;
    }
    #E() {
      if (this.#Z.get(this.queryHash) === this)
        this.scheduleGc();
    }
    #N(z) {
      let Y = (X) => {
        switch (z.type) {
          case "failed":
            return {
              ...X,
              fetchFailureCount: z.failureCount,
              fetchFailureReason: z.error
            };
          case "pause":
            return {
              ...X,
              fetchStatus: "paused"
            };
          case "continue":
            return {
              ...X,
              fetchStatus: "fetching"
            };
          case "fetch":
            return {
              ...X,
              ...Z6(X.data, this.options),
              fetchMeta: z.meta ?? null
            };
          case "success": {
            let Z = {
              ...X,
              ..._X(z.data, z.dataUpdatedAt),
              dataUpdateCount: X.dataUpdateCount + 1,
              ...!z.manual && {
                fetchStatus: "idle",
                fetchFailureCount: 0,
                fetchFailureReason: null
              }
            };
            return this.#X = z.manual ? Z : void 0, Z;
          }
          case "error": {
            let Z = z.error;
            return {
              ...X,
              error: Z,
              errorUpdateCount: X.errorUpdateCount + 1,
              errorUpdatedAt: Date.now(),
              fetchFailureCount: X.fetchFailureCount + 1,
              fetchFailureReason: Z,
              fetchStatus: "idle",
              status: "error",
              isInvalidated: !0
            };
          }
          case "invalidate":
            return {
              ...X,
              isInvalidated: !0
            };
          case "setState":
            return {
              ...X,
              ...z.state
            };
        }
      };
      this.state = Y(this.state), C.batch(() => {
        this.observers.slice().forEach((X) => {
          X.onQueryUpdate();
        }), this.#Z.notify({
          query: this,
          type: "updated",
          action: z
        });
      });
    }
  };
  function Z6(z, Y) {
    return {
      fetchFailureCount: 0,
      fetchFailureReason: null,
      fetchStatus: RY(Y.networkMode) ? "fetching" : "paused",
      ...z === void 0 && {
        error: null,
        status: "pending"
      }
    };
  }
  function _X(z, Y) {
    return {
      data: z,
      dataUpdatedAt: Y ?? Date.now(),
      error: null,
      isInvalidated: !1,
      status: "success"
    };
  }
  function PX(z) {
    let Y = typeof z.initialData === "function" ? z.initialData() : z.initialData, X = Y !== void 0, Z = X ? typeof z.initialDataUpdatedAt === "function" ? z.initialDataUpdatedAt() : z.initialDataUpdatedAt : 0;
    return {
      data: Y,
      dataUpdateCount: 0,
      dataUpdatedAt: X ? Z ?? Date.now() : 0,
      error: null,
      errorUpdateCount: 0,
      errorUpdatedAt: 0,
      fetchFailureCount: 0,
      fetchFailureReason: null,
      fetchMeta: null,
      isInvalidated: !1,
      status: X ? "success" : "pending",
      fetchStatus: "idle"
    };
  }

  // node_modules/@tanstack/query-core/build/modern/queryCache.js
  var IX = class extends s {
    #z;
    constructor(z = {}) {
      super();
      this.config = z, this.#z = /* @__PURE__ */ new Map;
    }
    build(z, Y, X) {
      let Z = Y.queryKey, $ = Y.queryHash ?? Tz(Z, Y), G = this.get($);
      if (!G)
        G = new FX({
          client: z,
          queryKey: Z,
          queryHash: $,
          options: z.defaultQueryOptions(Y),
          state: X,
          defaultOptions: z.getQueryDefaults(Z)
        }), this.add(G);
      return G;
    }
    add(z) {
      if (!this.#z.has(z.queryHash))
        this.#z.set(z.queryHash, z), this.notify({
          type: "added",
          query: z
        });
    }
    remove(z) {
      if (this.#z.get(z.queryHash) === z)
        z.destroy(), this.#z.delete(z.queryHash), this.notify({
          type: "removed",
          query: z
        });
    }
    clear() {
      C.batch(() => {
        this.getAll().forEach((z) => {
          this.remove(z);
        });
      });
    }
    get(z) {
      return this.#z.get(z);
    }
    getAll() {
      return [...this.#z.values()];
    }
    find(z) {
      let Y = {
        exact: !0,
        ...z
      };
      return this.getAll().find((X) => dz(Y, X));
    }
    findAll(z = {}) {
      let Y = this.getAll();
      return Object.keys(z).length > 0 ? Y.filter((X) => dz(z, X)) : Y;
    }
    notify(z) {
      C.batch(() => {
        this.listeners.forEach((Y) => {
          Y(z);
        });
      });
    }
    onFocus() {
      C.batch(() => {
        this.getAll().forEach((z) => {
          z.onFocus();
        });
      });
    }
    onOnline() {
      C.batch(() => {
        this.getAll().forEach((z) => {
          z.onOnline();
        });
      });
    }
  };

  // node_modules/@tanstack/query-core/build/modern/queryClient.js
  var MY = class {
    #z;
    #Y;
    #X;
    #Z;
    #J;
    #$;
    #W;
    #U;
    constructor(z = {}) {
      this.#z = z.queryCache || new IX, this.#Y = z.mutationCache || new KX, this.#X = z.defaultOptions || {}, this.#Z = /* @__PURE__ */ new Map, this.#J = /* @__PURE__ */ new Map, this.#$ = 0;
    }
    mount() {
      if (this.#$++, this.#$ !== 1)
        return;
      this.#W = pz.subscribe(async (z) => {
        if (z)
          await this.resumePausedMutations(), this.#z.onFocus();
      }), this.#U = Vz.subscribe(async (z) => {
        if (z)
          await this.resumePausedMutations(), this.#z.onOnline();
      });
    }
    unmount() {
      if (this.#$--, this.#$ !== 0)
        return;
      this.#W?.(), this.#W = void 0, this.#U?.(), this.#U = void 0;
    }
    isFetching(z) {
      return this.#z.findAll({
        ...z,
        fetchStatus: "fetching"
      }).length;
    }
    isMutating(z) {
      return this.#Y.findAll({
        ...z,
        status: "pending"
      }).length;
    }
    getQueryData(z) {
      let Y = this.defaultQueryOptions({ queryKey: z });
      return this.#z.get(Y.queryHash)?.state.data;
    }
    ensureQueryData(z) {
      let Y = this.defaultQueryOptions(z), X = this.#z.build(this, Y), Z = X.state.data;
      if (Z === void 0)
        return this.fetchQuery(z);
      if (z.revalidateIfStale && X.isStaleByTime(e(Y.staleTime, X)))
        this.prefetchQuery(Y);
      return Promise.resolve(Z);
    }
    getQueriesData(z) {
      return this.#z.findAll(z).map(({ queryKey: Y, state: X }) => {
        return [Y, X.data];
      });
    }
    setQueryData(z, Y, X) {
      let Z = this.defaultQueryOptions({ queryKey: z }), $ = this.#z.get(Z.queryHash)?.state.data, G = VX(Y, $);
      if (G === void 0)
        return;
      return this.#z.build(this, Z).setData(G, {
        ...X,
        manual: !0
      });
    }
    setQueriesData(z, Y, X) {
      return C.batch(() => this.#z.findAll(z).map(({ queryKey: Z }) => [Z, this.setQueryData(Z, Y, X)]));
    }
    getQueryState(z) {
      let Y = this.defaultQueryOptions({ queryKey: z });
      return this.#z.get(Y.queryHash)?.state;
    }
    removeQueries(z) {
      let Y = this.#z;
      C.batch(() => {
        Y.findAll(z).forEach((X) => {
          Y.remove(X);
        });
      });
    }
    resetQueries(z, Y) {
      let X = this.#z;
      return C.batch(() => {
        let Z = X.findAll(z), $ = new Set(Z);
        return Z.forEach((G) => {
          G.reset();
        }), this.refetchQueries({
          type: "active",
          predicate: (G) => $.has(G)
        }, Y);
      });
    }
    cancelQueries(z, Y = {}) {
      let X = {
        revert: !0,
        ...Y
      }, Z = C.batch(() => this.#z.findAll(z).map(($) => $.cancel(X)));
      return Promise.all(Z).then(w).catch(w);
    }
    invalidateQueries(z, Y = {}) {
      return C.batch(() => {
        if (this.#z.findAll(z).forEach((X) => {
          X.invalidate();
        }), z?.refetchType === "none")
          return Promise.resolve();
        return this.refetchQueries({
          ...z,
          type: z?.refetchType ?? z?.type ?? "active"
        }, Y);
      });
    }
    refetchQueries(z, Y = {}) {
      let X = {
        ...Y,
        cancelRefetch: Y.cancelRefetch ?? !0
      }, Z = C.batch(() => this.#z.findAll(z).filter(($) => !$.isDisabled() && !$.isStatic()).map(($) => {
        let G = $.fetch(void 0, X), J = $.state.fetchStatus === "paused";
        if (!X.throwOnError || J)
          G = G.catch(w);
        return J ? Promise.resolve() : G;
      }));
      return Promise.all(Z).then(w);
    }
    async query(z) {
      let Y = this.defaultQueryOptions(z);
      if (Y.retry === void 0)
        Y.retry = !1;
      let X = this.#z.build(this, Y), Z = X.isStaleByTime(e(Y.staleTime, X)) ? await X.fetch(Y) : X.state.data, $ = Y.select;
      if ($)
        return $(Z);
      return Z;
    }
    fetchQuery(z) {
      let Y = this.defaultQueryOptions(z);
      if (Y.retry === void 0)
        Y.retry = !1;
      let X = this.#z.build(this, Y);
      return X.isStaleByTime(e(Y.staleTime, X)) ? X.fetch(Y) : Promise.resolve(X.state.data);
    }
    prefetchQuery(z) {
      return this.fetchQuery(z).then(w).catch(w);
    }
    infiniteQuery(z) {
      return z._type = "infinite", this.query(z);
    }
    fetchInfiniteQuery(z) {
      return z._type = "infinite", this.fetchQuery(z);
    }
    prefetchInfiniteQuery(z) {
      return this.fetchInfiniteQuery(z).then(w).catch(w);
    }
    ensureInfiniteQueryData(z) {
      return z._type = "infinite", this.ensureQueryData(z);
    }
    resumePausedMutations() {
      if (Vz.isOnline())
        return this.#Y.resumePausedMutations();
      return Promise.resolve();
    }
    getQueryCache() {
      return this.#z;
    }
    getMutationCache() {
      return this.#Y;
    }
    getDefaultOptions() {
      return this.#X;
    }
    setDefaultOptions(z) {
      this.#X = z;
    }
    setQueryDefaults(z, Y) {
      this.#Z.set(g(z), {
        queryKey: z,
        defaultOptions: Y
      });
    }
    getQueryDefaults(z) {
      let Y = [...this.#Z.values()], X = {};
      return Y.forEach((Z) => {
        if (i(z, Z.queryKey))
          Object.assign(X, Z.defaultOptions);
      }), X;
    }
    setMutationDefaults(z, Y) {
      this.#J.set(g(z), {
        mutationKey: z,
        defaultOptions: Y
      });
    }
    getMutationDefaults(z) {
      let Y = [...this.#J.values()], X = {};
      return Y.forEach((Z) => {
        if (i(z, Z.mutationKey))
          Object.assign(X, Z.defaultOptions);
      }), X;
    }
    defaultQueryOptions(z) {
      if (z._defaulted)
        return z;
      let Y = {
        ...this.#X.queries,
        ...this.getQueryDefaults(z.queryKey),
        ...z,
        _defaulted: !0
      };
      if (!Y.queryHash)
        Y.queryHash = Tz(Y.queryKey, Y);
      if (Y.refetchOnReconnect === void 0)
        Y.refetchOnReconnect = Y.networkMode !== "always";
      if (Y.throwOnError === void 0)
        Y.throwOnError = !!Y.suspense;
      if (!Y.networkMode && Y.persister)
        Y.networkMode = "offlineFirst";
      if (Y.queryFn === Hz)
        Y.enabled = !1;
      return Y;
    }
    defaultMutationOptions(z) {
      if (z?._defaulted)
        return z;
      return {
        ...this.#X.mutations,
        ...z?.mutationKey && this.getMutationDefaults(z.mutationKey),
        ...z,
        _defaulted: !0
      };
    }
    clear() {
      this.#z.clear(), this.#Y.clear();
    }
  };
  // src/application/ports/system/query_engine.ts
  class d extends Error {
    kind;
    reason;
    constructor(z, Y) {
      super(z);
      this.kind = z;
      this.reason = Y;
    }
    code() {
      return "request." + this.kind;
    }
  }

  // src/infrastructure/system/query_engine.ts
  function RX() {
    return new MY({
      defaultOptions: {
        queries: {
          retry: !1,
          networkMode: "always",
          gcTime: 1 / 0,
          structuralSharing: !1
        }
      }
    });
  }
  function K6() {
    let z = RX();
    return {
      get: (Y) => z.getQueryData([Y]),
      put(Y, X) {
        z.setQueryData([Y], X);
      },
      remove(Y) {
        let X = z.getQueryCache().get(g([Y]));
        if (X)
          z.getQueryCache().remove(X);
      },
      clear: () => z.clear()
    };
  }
  function L6() {
    let z = RX(), Y = z.getQueryCache();
    return {
      run(X, Z) {
        let $ = [X], G = z.fetchQuery({
          queryKey: $,
          queryFn: ({ signal: N }) => Z((W) => {
            if (N.aborted)
              W();
            else
              N.addEventListener("abort", W, { once: !0 });
          })
        }), J = Y.get(g($));
        return G.catch((N) => {
          throw new d(jY(N) ? "cancelled" : "failed", N);
        }).finally(() => {
          if (J && Y.get(g($)) === J)
            Y.remove(J);
        });
      },
      cancel(X) {
        let Z = Y.get(g([X]));
        if (Z)
          Y.remove(Z);
      },
      clear: () => z.clear(),
      pending: () => Y.getAll().length
    };
  }
  var jX = Object.freeze({ records: K6, requests: L6 });

  // node_modules/p-queue/dist/lower-bound.js
  function SY(z, Y, X) {
    let Z = 0, $ = z.length;
    while ($ > 0) {
      let G = Math.trunc($ / 2), J = Z + G;
      if (X(z[J], Y) <= 0)
        Z = ++J, $ -= G + 1;
      else
        $ = G;
    }
    return Z;
  }

  // node_modules/p-queue/dist/priority-queue.js
  var O6 = 100;

  class Cz {
    #z = [];
    #Y = 0;
    #X() {
      if (this.#Y === 0)
        return;
      this.#z.splice(0, this.#Y), this.#Y = 0;
    }
    #Z(z) {
      for (let Y = this.#Y;Y < this.#z.length; Y++)
        if (z(this.#z[Y]))
          return Y;
      return -1;
    }
    #J() {
      let z = this.#z[this.#Y];
      if (this.#z[this.#Y] = void 0, this.#Y++, this.#Y === this.#z.length)
        this.#z.length = 0, this.#Y = 0;
      else if (this.#Y > O6 && this.#Y > this.#z.length / 2)
        this.#X();
      return z.run;
    }
    enqueue(z, Y) {
      let { priority: X = 0, id: Z } = Y ?? {}, { size: $ } = this, G = {
        priority: X,
        id: Z,
        run: z
      };
      if ($ === 0) {
        this.#z.length = 0, this.#Y = 0, this.#z.push(G);
        return;
      }
      if (this.#z.at(-1).priority >= X) {
        this.#z.push(G);
        return;
      }
      this.#X();
      let J = SY(this.#z, G, (N, W) => N.priority === W.priority ? 0 : W.priority - N.priority);
      this.#z.splice(J, 0, G);
    }
    setPriority(z, Y) {
      let X = this.#Z(($) => $.id === z);
      if (X === -1)
        throw ReferenceError(`No promise function with the id "${z}" exists in the queue.`);
      if (this.#z[X].priority === Y)
        return;
      let [Z] = this.#z.splice(X, 1);
      this.enqueue(Z.run, { priority: Y, id: z });
    }
    remove(z) {
      let Y = this.#Z((X) => (typeof z === "string" ? X.id : X.run) === z);
      if (Y === this.#Y)
        this.#J();
      else if (Y !== -1)
        this.#z.splice(Y, 1);
    }
    dequeue() {
      return this.#Y === this.#z.length ? void 0 : this.#J();
    }
    filter(z) {
      let Y = [];
      for (let X = this.#Y;X < this.#z.length; X++) {
        let Z = this.#z[X];
        if (Z.priority === z.priority)
          Y.push(Z.run);
      }
      return Y;
    }
    get size() {
      return this.#z.length - this.#Y;
    }
  }

  // node_modules/p-queue/dist/index.js
  var iz = 2147483647, MX = globalThis.process?.getBuiltinModule?.("node:async_hooks"), _6 = (z) => {
    if (MX === void 0)
      return z;
    let Y = new MX.AsyncResource("PQueueTask");
    return () => Y.runInAsyncScope(z);
  }, TX = (z) => {
    if (z !== void 0 && !(Number.isFinite(z) && z > 0 && z <= iz))
      throw TypeError(`Expected \`timeout\` to be a positive finite number up to ${iz}, got \`${z}\` (${typeof z})`);
  }, xX = (z, Y) => {
    if (!(typeof Y === "number" && Y >= 1 && (Y === 1 / 0 || Number.isInteger(Y))))
      throw TypeError(`Expected \`${z}\` to be an integer from 1 and up or \`Infinity\`, got \`${String(Y)}\` (${typeof Y})`);
  }, P6 = (z, Y, X) => {
    if (xX("intervalCap", Y), !(Number.isFinite(z) && z >= 0))
      throw TypeError(`Expected \`interval\` to be a finite number >= 0, got \`${String(z)}\` (${typeof z})`);
    if (Y !== 1 / 0 && z > iz)
      throw TypeError(`Expected \`interval\` to be at most ${iz} with an \`intervalCap\`, got \`${z}\``);
    if (X && z === 0)
      throw TypeError("The `strict` option requires a non-zero `interval`");
    if (X && Y === 1 / 0)
      throw TypeError("The `strict` option requires a finite `intervalCap`");
  };

  class az extends EventTarget {
    #z;
    #Y;
    #X = 0;
    #Z;
    #J = !1;
    #$ = !1;
    #W;
    #U = 0;
    #V;
    #E;
    #N;
    #A = [];
    #Q = 0;
    #G;
    #R;
    #H = 0;
    #F;
    #D;
    #d = 1n;
    #j = /* @__PURE__ */ new Set;
    #O = /* @__PURE__ */ new Map;
    #K = /* @__PURE__ */ new Set;
    #M;
    constructor(z) {
      super();
      globalThis.process?.getBuiltinModule?.("node:events")?.setMaxListeners(1 / 0, this);
      let { carryoverIntervalCount: Y = !1, intervalCap: X = 1 / 0, interval: Z = 0, concurrency: $ = 1 / 0, autoStart: G = !0, queueClass: J = Cz, strict: N = !1, timeout: W } = z ?? {};
      P6(Z, X, N), this.#z = Y, this.#Y = X === 1 / 0 || Z === 0, this.#Z = X, this.#W = Z, this.#N = N, this.#R = J, this.#G = new this.#R, this.concurrency = $, this.timeout = W, this.#D = !G, this.#u();
    }
    #T(z, Y) {
      let X = this.#O.get(z);
      if (!X) {
        let $ = /* @__PURE__ */ new Set, G = () => {
          this.#O.delete(z);
          for (let J of $)
            J();
        };
        X = { callbacks: $, dispatch: G }, this.#O.set(z, X), z.addEventListener("abort", G, { once: !0 });
      }
      let Z = X;
      return Z.callbacks.add(Y), () => {
        if (Z.callbacks.delete(Y), Z.callbacks.size > 0 || this.#O.get(z) !== Z)
          return;
        this.#O.delete(z), z.removeEventListener("abort", Z.dispatch);
      };
    }
    #B(z, Y) {
      this.dispatchEvent(new CustomEvent(z, { detail: Y }));
    }
    async#L(z, Y) {
      let X = Array.isArray(z) ? z : [z];
      return new Promise((Z) => {
        let $ = new AbortController, G = () => {
          if (Y && !Y())
            return;
          $.abort(), Z();
        };
        for (let J of X)
          this.addEventListener(J, G, { signal: $.signal });
      });
    }
    get #q() {
      if (this.#Y || this.#G.size === 0)
        return !1;
      let z = Date.now();
      if (this.#N)
        return this.#S(z), this.#C() >= this.#Z;
      return (this.#V === void 0 && this.#U <= z ? this.#x : this.#X) >= this.#Z;
    }
    get #x() {
      return this.#z ? this.#H : 0;
    }
    #I() {
      let z = this.#q;
      if (z === this.#J)
        return;
      this.#J = z, this.#B(z ? "rateLimit" : "rateLimitCleared");
    }
    #l() {
      if (this.#Y)
        return;
      this.#n(), this.#_();
    }
    #_() {
      if (this.#Y || this.#$)
        return;
      this.#$ = !0, queueMicrotask(() => {
        this.#$ = !1, this.#I();
      });
    }
    #u() {
      if (this.#Y)
        return;
      this.addEventListener("add", () => {
        if (this.#G.size > 0)
          this.#_();
      }), this.addEventListener("next", () => {
        this.#_();
      });
    }
    #S(z) {
      while (this.#Q < this.#A.length) {
        let X = this.#A[this.#Q];
        if (X !== void 0 && z - X >= this.#W)
          this.#Q++;
        else
          break;
      }
      if (!(this.#Q > 100 && this.#Q > this.#A.length / 2 || this.#Q === this.#A.length))
        return;
      this.#A = this.#A.slice(this.#Q), this.#Q = 0;
    }
    #c(z) {
      if (this.#N)
        this.#A.push(z);
      else
        this.#X++;
    }
    #n() {
      if (this.#N) {
        if (this.#A.length > this.#Q)
          this.#A.pop();
        return;
      }
      if (this.#X > 0)
        this.#X--;
    }
    #C() {
      return this.#A.length - this.#Q;
    }
    get #w() {
      if (this.#Y)
        return !0;
      return (this.#N ? this.#C() : this.#X) < this.#Z;
    }
    get #o() {
      return this.#H < this.#F;
    }
    #s() {
      if (this.#H--, this.#H === 0)
        this.#B("pendingZero");
      this.#P(), this.#B("next");
    }
    #i() {
      if (this.#E = void 0, this.#m(), !this.#D)
        this.#g();
    }
    #f(z) {
      if (this.#N) {
        if (this.#S(z), this.#C() >= this.#Z) {
          let X = this.#A[this.#Q], Z = this.#W - (z - X);
          return this.#k(Z), !0;
        }
        return !1;
      }
      if (this.#V === void 0) {
        let Y = this.#U - z;
        if (Y <= 0)
          this.#X = this.#x;
        else
          return this.#k(Y), !0;
      }
      return !1;
    }
    #k(z) {
      if (this.#E !== void 0)
        return;
      this.#E = setTimeout(() => {
        this.#i();
      }, z);
    }
    #b() {
      if (this.#V === void 0)
        return;
      clearInterval(this.#V), this.#V = void 0;
    }
    #h() {
      if (this.#E === void 0)
        return;
      clearTimeout(this.#E), this.#E = void 0;
    }
    #y() {
      if (this.#b(), this.#B("empty"), this.#H > 0 || this.#G.size > 0)
        return;
      if (this.#h(), this.#N)
        this.#S(Date.now());
      this.#B("idle");
    }
    #v() {
      let z;
      do
        z = this.#a();
      while (z === void 0);
      return z;
    }
    #a() {
      if (this.#G.size === 0)
        return this.#y(), !1;
      if (this.#D) {
        if (!this.#w)
          this.#f(Date.now());
        return !1;
      }
      let z = Date.now(), Y = !this.#f(z);
      if (this.#w && this.#o) {
        let X = this.#G.dequeue();
        if (!this.#Y)
          this.#c(z), this.#_();
        if (Y)
          this.#g();
        let Z = this.#H;
        if (X(), this.#H === Z) {
          this.#B("next");
          return;
        }
        return this.#B("active"), !0;
      }
      return !1;
    }
    #g() {
      if (this.#Y || this.#V !== void 0 || this.#N)
        return;
      this.#h(), this.#V = setInterval(() => {
        this.#m();
      }, this.#W), this.#U = Date.now() + this.#W;
    }
    #m() {
      if (!this.#N) {
        if (this.#V !== void 0)
          if (this.#X === 0 && this.#H === 0)
            this.#b();
          else
            this.#U = Date.now() + this.#W;
        this.#X = this.#x;
      }
      this.#P(), this.#_();
    }
    #P() {
      while (this.#v())
        ;
    }
    #p() {
      if (this.#G.size > 0)
        this.#P();
    }
    async#r(z, Y, X) {
      let Z = Y.id ?? (this.#d++).toString();
      if (Y = {
        timeout: this.#M,
        ...Y,
        id: Z
      }, TX(Y.timeout), Y.priority !== void 0 && (typeof Y.priority !== "number" || Number.isNaN(Y.priority)))
        throw TypeError(`Expected \`priority\` to be a number, got \`${String(Y.priority)}\` (${typeof Y.priority})`);
      return X.id = Z, X.priority = Y.priority ?? 0, new Promise(($, G) => {
        if (Y.signal?.aborted) {
          G(Y.signal.reason);
          return;
        }
        let J = _6(async () => {
          if (X.stopListeningForAbort?.(), this.#K.delete(X), Y.signal?.aborted) {
            this.#l(), G(Y.signal.reason);
            return;
          }
          this.#H++;
          let W = {
            id: Z,
            priority: X.priority,
            startTime: Date.now(),
            timeout: Y.timeout
          };
          this.#j.add(W);
          let { signal: H } = Y, V, B, K;
          try {
            if (Y.timeout !== void 0) {
              let { signal: U, timeout: O } = Y, A = new AbortController;
              if (K = setTimeout(() => {
                A.abort(new SX(`Task timed out after ${O}ms (queue has ${this.#H} running, ${this.#G.size} waiting)`));
              }, O), U)
                B = this.#T(U, () => {
                  A.abort(U.reason);
                });
              H = A.signal;
            }
            let L;
            if (H) {
              let U = H, O = new Promise((A, _) => {
                V = this.#T(U, () => {
                  _(U.reason);
                });
              });
              L = Promise.race([O, (async () => z({ signal: H }))()]);
            } else
              try {
                L = z({ signal: H });
              } catch (U) {
                L = Promise.reject(U);
              }
            let E = await L;
            $(E), this.#B("completed", E);
          } catch (L) {
            G(L), this.#B("error", L);
          } finally {
            clearTimeout(K), V?.(), B?.(), this.#j.delete(W), queueMicrotask(() => {
              this.#s();
            });
          }
        }), N = this.#G.size > 0;
        if (this.#G.enqueue(J, Y), X.reject = G, this.#K.add(X), Y.signal) {
          let { signal: W } = Y;
          X.stopListeningForAbort = this.#T(W, () => {
            if (this.#K.delete(X), this.#G instanceof Cz)
              this.#G.remove(J);
            else
              this.#G.remove(Z);
            G(W.reason), this.#P(), this.#B("next");
          });
        }
        if (this.#B("add"), N)
          this.#P();
        else
          this.#v();
      });
    }
    get timeout() {
      return this.#M;
    }
    set timeout(z) {
      TX(z), this.#M = z;
    }
    get concurrency() {
      return this.#F;
    }
    set concurrency(z) {
      xX("concurrency", z), this.#F = z, this.#p();
    }
    setPriority(z, Y) {
      if (typeof Y !== "number" || !Number.isFinite(Y))
        throw TypeError(`Expected \`priority\` to be a finite number, got \`${Y}\` (${typeof Y})`);
      for (let X of this.#K)
        if (X.id === z) {
          this.#G.setPriority(z, Y), X.priority = Y;
          return;
        }
      throw ReferenceError(`No promise function with the id "${z}" exists in the queue.`);
    }
    add(z, Y = {}) {
      let X = {}, Z = this.#r(z, Y, X);
      if (X.promise = Z, X.isCleared)
        Z.catch(() => {
          return;
        });
      return Z;
    }
    async addAll(z, Y) {
      return Promise.all(z.map(async (X) => this.add(X, Y)));
    }
    start() {
      if (!this.#D)
        return this;
      return this.#D = !1, this.#p(), this;
    }
    pause() {
      this.#D = !0;
    }
    clear() {
      if (this.#G.size === 0)
        return;
      this.#G = new this.#R;
      let z = new DOMException("The queue was cleared", "AbortError");
      for (let Y of this.#K)
        Y.stopListeningForAbort?.(), Y.isCleared = !0, Y.promise?.catch(() => {
          return;
        }), Y.reject(z);
      this.#K.clear(), this.#y(), this.#I(), this.#B("next");
    }
    async onEmpty() {
      if (this.#G.size === 0)
        return;
      await this.#L(["empty", "active"], () => this.#G.size === 0);
    }
    async onSizeLessThan(z) {
      if (this.#G.size < z)
        return;
      await this.#L(["next", "active"], () => this.#G.size < z);
    }
    async onIdle() {
      if (this.#H === 0 && this.#G.size === 0)
        return;
      await this.#L("idle");
    }
    async onPendingZero() {
      if (this.#H === 0)
        return;
      await this.#L("pendingZero");
    }
    async onRateLimit() {
      if (this.#I(), this.isRateLimited)
        return;
      await this.#L("rateLimit");
    }
    async onRateLimitCleared() {
      if (this.#I(), !this.isRateLimited)
        return;
      await this.#L("rateLimitCleared");
    }
    onError() {
      return new Promise((z, Y) => {
        this.addEventListener("error", (X) => {
          Y(X.detail);
        }, { once: !0 });
      });
    }
    get size() {
      return this.#G.size;
    }
    sizeBy(z) {
      return this.#G.filter(z).length;
    }
    get pending() {
      return this.#H;
    }
    get isPaused() {
      return this.#D;
    }
    get isRateLimited() {
      return this.#q;
    }
    get isSaturated() {
      return this.#G.size > 0 && (this.#H >= this.#F || this.isRateLimited);
    }
    get runningTasks() {
      return Array.from(this.#j, (z) => ({
        ...z,
        timeoutRemaining: z.timeout === void 0 ? void 0 : Math.max(0, z.startTime + z.timeout - Date.now())
      }));
    }
  }

  class SX extends DOMException {
    constructor(z) {
      super(z, "TimeoutError");
    }
  }

  // src/infrastructure/system/dispatch.ts
  var CX = (z) => {
    let Y = new az({ concurrency: z });
    return {
      async add(X) {
        try {
          await Y.add(X);
        } catch (Z) {
          throw new d("failed", Z);
        }
      }
    };
  };

  // node_modules/robot3/machine.js
  function h(z) {
    return { enumerable: !0, value: z };
  }
  function qX(z) {
    return { enumerable: !0, writable: !0, value: z };
  }
  var Uz = {}, F6 = () => !0, wX = () => ({}), qY = (z) => z, I6 = (z, Y, X, Z) => z.apply(X, Z) && Y.apply(X, Z), fX = (z, Y, X, [Z, $]) => Y.call(X, z.call(X, Z, $), $), wz = (z, Y) => Object.freeze(Object.create(z, Y));
  function CY(z, Y, X) {
    return z.reduce((Z, $) => {
      return function(...G) {
        return X(Z, $, this, G);
      };
    }, Y);
  }
  function kX(z) {
    return wz(this, { fn: h(z) });
  }
  var wY = {}, c9 = kX.bind(wY);
  var bX = {}, n9 = kX.bind(bX);
  function qz(z, Y) {
    return Y.filter((X) => z.isPrototypeOf(X));
  }
  function hX(z, Y, ...X) {
    let Z = CY(qz(bX, X).map((G) => G.fn), F6, I6), $ = CY(qz(wY, X).map((G) => G.fn), qY, fX);
    return wz(this, {
      from: h(z),
      to: h(Y),
      guards: h(Z),
      reducers: h($)
    });
  }
  var yX = {}, vX = {}, gX = hX.bind(yX), o9 = hX.bind(vX, null);
  function mX(z, Y, X) {
    return lX(Y, z, X, this.immediates) || z;
  }
  function R6(z, Y, X, Z) {
    if (Z !== z.current)
      Y.context = this.reducers.call(Y, Y.context, X);
    return this.immediates ? mX.call(this, z, Y, X) : z;
  }
  function j6(z) {
    let Y = /* @__PURE__ */ new Map;
    for (let X of z) {
      if (!Y.has(X.from))
        Y.set(X.from, []);
      Y.get(X.from).push(X);
    }
    return Y;
  }
  var M6 = { enter: qY };
  function pX(...z) {
    let Y = qz(yX, z), X = qz(vX, z), Z = qz(wY, z), $ = {
      final: h(!Y.length && !X.length),
      transitions: h(j6(Y))
    };
    if (X.length)
      $.immediates = h(X), $.enter = h(mX);
    if (Z.length)
      $.reducers = h(CY(Z.map((G) => G.fn), qY, fX)), $.enter = h(R6);
    return wz(M6, $);
  }
  var T6 = {
    get state() {
      return {
        name: this.current,
        value: this.states[this.current]
      };
    }
  };
  function dX(z, Y, X = wX) {
    if (typeof z !== "string")
      X = Y || wX, Y = z, z = Object.keys(Y)[0];
    if (Uz._create)
      Uz._create(z, Y);
    return wz(T6, {
      context: h(X),
      current: h(z),
      states: h(Y)
    });
  }
  function lX(z, Y, X, Z) {
    let { context: $ } = z;
    for (let { to: G, guards: J, reducers: N } of Z)
      if (J($, X)) {
        z.context = N.call(z, $, X);
        let W = Y.original || Y, H = wz(W, {
          current: h(G),
          original: { value: W }
        });
        if (Uz._onEnter)
          Uz._onEnter(Y, G, z.context, $, X);
        let V = H.state.value;
        z.machine = H;
        let B = V.enter(H, z, X, Y.current);
        return z.onChange(z), B;
      }
  }
  function x6(z, Y) {
    let X = Y.type || Y, { machine: Z } = z, { value: $, name: G } = Z.state;
    if ($.transitions.has(X))
      return lX(z, Z, Y, $.transitions.get(X)) || Z;
    else if (Uz._send)
      Uz._send(X, G);
    return Z;
  }
  var S6 = {
    send(z) {
      x6(this, z);
    }
  };
  function uX(z, Y, X, Z) {
    let $ = Object.create(S6, {
      machine: qX(z),
      context: qX(z.context(X, Z)),
      onChange: h(Y)
    });
    return $.send = $.send.bind($), $.machine = $.machine.state.value.enter($.machine, $, Z), $;
  }

  // src/infrastructure/system/machine.ts
  var cX = (z, Y) => {
    let X = Object.fromEntries(Object.entries(Y).map(([$, G]) => [$, pX(...Object.entries(G).map(([J, N]) => gX(J, N)))])), Z = dX(z, X);
    return () => {
      let $ = uX(Z, () => {}), G = !1;
      return {
        state: () => $.machine.current,
        send(J) {
          if (!G)
            $.send(J);
        },
        stop() {
          G = !0;
        }
      };
    };
  };

  // node_modules/@preact/signals-core/dist/signals-core.module.js
  var C6 = Symbol.for("preact-signals");
  function fY() {
    if (!(zz > 1)) {
      var z, Y = !1;
      (function() {
        var $ = tz;
        tz = void 0;
        while ($ !== void 0) {
          var G = $.S;
          if (G.v === $.v) {
            for (var J = G.t;J !== void 0; J = J.x)
              if (J.i === $.i)
                J.i = G.i;
          }
          $ = $.o;
        }
      })();
      while (kz !== void 0) {
        var X = kz;
        kz = void 0, rz++;
        while (X !== void 0) {
          var Z = X.u;
          if (X.u = void 0, X.f &= -3, !(8 & X.f) && iX(X))
            try {
              X.c();
            } catch ($) {
              if (!Y)
                z = $, Y = !0;
            }
          X = Z;
        }
      }
      if (rz = 0, zz--, Y)
        throw z;
    } else
      zz--;
  }
  var fz, M = void 0;
  function zY(z) {
    var Y = M, X = fz;
    M = void 0, fz = void 0;
    try {
      return z();
    } finally {
      M = Y, fz = X;
    }
  }
  var kz = void 0, zz = 0, rz = 0;
  var nX = 0, tz = void 0, ez = 0;
  function oX(z) {
    if (M !== void 0) {
      var Y = z.n;
      if (Y === void 0 || Y.t !== M) {
        if (Y = { i: 0, S: z, p: M.s, n: void 0, t: M, e: void 0, x: void 0, r: Y }, M.s !== void 0)
          M.s.n = Y;
        if (M.s = Y, z.n = Y, 32 & M.f)
          z.S(Y);
        return Y;
      } else if (Y.i === -1) {
        if (Y.i = 0, Y.n !== void 0) {
          if (Y.n.p = Y.p, Y.p !== void 0)
            Y.p.n = Y.n;
          Y.p = M.s, Y.n = void 0, M.s.n = Y, M.s = Y;
        }
        return Y;
      }
    }
  }
  function v(z, Y) {
    this.v = z, this.i = 0, this.n = void 0, this.t = void 0, this.l = 0, this.W = Y == null ? void 0 : Y.watched, this.Z = Y == null ? void 0 : Y.unwatched, this.name = Y == null ? void 0 : Y.name;
  }
  v.prototype.brand = C6;
  v.prototype.h = function() {
    return !0;
  };
  v.prototype.S = function(z) {
    var Y = this, X = this.t;
    if (X !== z && z.e === void 0)
      if (z.x = X, this.t = z, X !== void 0)
        X.e = z;
      else
        zY(function() {
          var Z;
          (Z = Y.W) == null || Z.call(Y);
        });
  };
  v.prototype.U = function(z) {
    var Y = this;
    if (this.t !== void 0) {
      var { e: X, x: Z } = z;
      if (X !== void 0)
        X.x = Z, z.e = void 0;
      if (Z !== void 0)
        Z.e = X, z.x = void 0;
      if (z === this.t) {
        if (this.t = Z, Z === void 0)
          zY(function() {
            var $;
            ($ = Y.Z) == null || $.call(Y);
          });
      }
    }
  };
  v.prototype.subscribe = function(z) {
    var Y = this;
    return w6(function() {
      var X = Y.value;
      zY(function() {
        return z(X);
      });
    }, { name: "sub" });
  };
  v.prototype.valueOf = function() {
    return this.value;
  };
  v.prototype.toString = function() {
    return this.value + "";
  };
  v.prototype.toJSON = function() {
    return this.value;
  };
  v.prototype.peek = function() {
    var z = this;
    return zY(function() {
      return z.value;
    });
  };
  Object.defineProperty(v.prototype, "value", { get: function() {
    var z = oX(this);
    if (z !== void 0)
      z.i = this.i;
    return this.v;
  }, set: function(z) {
    if (z !== this.v) {
      if (rz > 100)
        throw Error("Cycle detected");
      (function(X) {
        if (zz !== 0 && rz === 0) {
          if (X.l !== nX)
            X.l = nX, tz = { S: X, v: X.v, i: X.i, o: tz };
        }
      })(this), this.v = z, this.i++, ez++, zz++;
      try {
        for (var Y = this.t;Y !== void 0; Y = Y.x)
          Y.t.N();
      } finally {
        fY();
      }
    }
  } });
  function sX(z, Y) {
    return new v(z, Y);
  }
  function iX(z) {
    for (var Y = z.s;Y !== void 0; Y = Y.n)
      if (Y.S.i !== Y.i || !Y.S.h() || Y.S.i !== Y.i)
        return !0;
    return !1;
  }
  function aX(z) {
    for (var Y = z.s;Y !== void 0; Y = Y.n) {
      var X = Y.S.n;
      if (X !== void 0)
        Y.r = X;
      if (Y.S.n = Y, Y.i = -1, Y.n === void 0) {
        z.s = Y;
        break;
      }
    }
  }
  function rX(z) {
    var Y = z.s, X = void 0;
    while (Y !== void 0) {
      var Z = Y.p;
      if (Y.i === -1) {
        if (Y.S.U(Y), Z !== void 0)
          Z.n = Y.n;
        if (Y.n !== void 0)
          Y.n.p = Z;
      } else
        X = Y;
      if (Y.S.n = Y.r, Y.r !== void 0)
        Y.r = void 0;
      Y = Z;
    }
    z.s = X;
  }
  function Az(z, Y) {
    v.call(this, void 0, Y), this.x = z, this.s = void 0, this.g = ez - 1, this.f = 4;
  }
  Az.prototype = new v;
  Az.prototype.h = function() {
    if (this.f &= -3, 1 & this.f)
      return !1;
    if ((36 & this.f) == 32)
      return !0;
    if (this.f &= -5, this.g === ez)
      return !0;
    if (this.g = ez, this.f |= 1, this.i > 0 && !iX(this))
      return this.f &= -2, !0;
    var z = M;
    try {
      aX(this), M = this;
      var Y = this.x();
      if (16 & this.f || this.v !== Y || this.i === 0)
        this.v = Y, this.f &= -17, this.i++;
    } catch (X) {
      this.v = X, this.f |= 16, this.i++;
    }
    return M = z, rX(this), this.f &= -2, !0;
  };
  Az.prototype.S = function(z) {
    if (this.t === void 0) {
      this.f |= 36;
      for (var Y = this.s;Y !== void 0; Y = Y.n)
        Y.S.S(Y);
    }
    v.prototype.S.call(this, z);
  };
  Az.prototype.U = function(z) {
    if (this.t !== void 0) {
      if (v.prototype.U.call(this, z), this.t === void 0) {
        this.f &= -33;
        for (var Y = this.s;Y !== void 0; Y = Y.n)
          Y.S.U(Y);
      }
    }
  };
  Az.prototype.N = function() {
    if (!(2 & this.f)) {
      this.f |= 6;
      for (var z = this.t;z !== void 0; z = z.x)
        z.t.N();
    }
  };
  Object.defineProperty(Az.prototype, "value", { get: function() {
    if (1 & this.f)
      throw Error("Cycle detected");
    var z = oX(this);
    if (this.h(), z !== void 0)
      z.i = this.i;
    if (16 & this.f)
      throw this.v;
    return this.v;
  } });
  function tX(z) {
    var Y = z.j;
    if (z.j = void 0, typeof Y == "function") {
      zz++;
      var X = M;
      M = void 0;
      try {
        Y();
      } catch (Z) {
        throw z.x = void 0, z.f &= -2, z.f |= 8, kY(z), Z;
      } finally {
        M = X, fY();
      }
    }
  }
  function kY(z) {
    for (var Y = z.s;Y !== void 0; Y = Y.n)
      Y.S.U(Y);
    z.s = void 0, tX(z);
  }
  function q6(z) {
    if (M !== this)
      throw Error("Out-of-order effect");
    rX(this), M = z, this.f &= -2;
    try {
      if (8 & this.f)
        kY(this);
    } finally {
      fY();
    }
  }
  function Qz(z, Y) {
    if (this.x = z, this.j = void 0, this.s = void 0, this.u = void 0, this.f = 32, this.name = Y == null ? void 0 : Y.name, fz)
      fz.push(this);
  }
  Qz.prototype.c = function() {
    var z = this.S();
    try {
      if (8 & this.f)
        return;
      if (this.x === void 0)
        return;
      var Y = this.x();
      if (typeof Y == "function")
        this.j = Y;
    } finally {
      z();
    }
  };
  Qz.prototype.S = function() {
    if (1 & this.f)
      throw Error("Cycle detected");
    this.f |= 1, this.f &= -9, tX(this), aX(this), zz++;
    var z = M;
    return M = this, q6.bind(this, z);
  };
  Qz.prototype.N = function() {
    if (!(2 & this.f))
      this.f |= 2, this.u = kz, kz = this;
  };
  Qz.prototype.d = function() {
    if (this.x = void 0, this.f |= 8, !(1 & this.f))
      kY(this);
  };
  Qz.prototype.dispose = function() {
    this.d();
  };
  function w6(z, Y) {
    var X = new Qz(z, Y);
    try {
      X.c();
    } catch ($) {
      throw X.d(), $;
    }
    var Z = X.d.bind(X);
    return Z[Symbol.dispose] = Z, Z;
  }

  // src/infrastructure/system/signal_channel.ts
  function eX() {
    let z = sX(0), Y = /* @__PURE__ */ new Set;
    return {
      listen(X) {
        let Z = [];
        Y.add(Z);
        let $ = z.subscribe(() => {
          for (let G of Z.splice(0)) {
            if (!Y.has(Z))
              break;
            X(G);
          }
        });
        return () => {
          Y.delete(Z), Z.length = 0, $();
        };
      },
      send(X) {
        for (let Z of Y)
          Z.push(X);
        z.value = z.peek() + 1;
      }
    };
  }

  // src/infrastructure/system/session_diagnostics.ts
  function zZ(z, Y) {
    let X = {};
    function Z($, G = 1) {
      if (Number.isFinite(G))
        X[$] = (X[$] ?? 0) + Math.max(0, G);
    }
    try {
      if (!("lampaPosterRatingsMetrics" in Y))
        Object.defineProperty(Y, "lampaPosterRatingsMetrics", {
          configurable: !0,
          value: () => Object.freeze({ ...X })
        });
    } catch {}
    return {
      measure: Z,
      report($) {
        Z($.code === "ratings_source.native_fallback" ? "fallbacks" : "failures"), z.report($);
      }
    };
  }

  // src/domain/value_objects/media_key.ts
  function bY(z, Y) {
    if (typeof Y !== "string" && typeof Y !== "number")
      return null;
    let X = String(Y);
    return /^[1-9]\d*$/.test(X) ? Object.freeze({ type: z, id: X }) : null;
  }
  function T(z) {
    return z.type + ":" + z.id;
  }
  function YZ(z, Y) {
    let X = !z.catalog || typeof z.catalog === "string" && Y.includes(z.catalog), Z = z.tmdbId === null || z.tmdbId === void 0 ? null : z.tmdbId;
    return bY(z.type, Z ?? (X ? z.catalogId : null));
  }

  // src/application/session/preload_scope.ts
  function XZ(z) {
    let Y = /* @__PURE__ */ new Set;
    return {
      covers(X) {
        for (let Z of Y)
          if (Z.keys.has(T(X)))
            return !0;
        return !1;
      },
      reset() {
        for (let X of Y)
          X.close();
      },
      open(X) {
        let Z = z.ticket(), $ = /* @__PURE__ */ new Set, G = () => Y.has(N) && Z.valid(), J = () => {
          if (!Y.delete(N))
            return;
          for (let W of $)
            W();
          $.clear();
        }, N = { keys: X, close: J };
        return Y.add(N), {
          active: G,
          close: J,
          add(W) {
            if (G())
              $.add(W);
            else
              W();
            return () => $.delete(W);
          }
        };
      }
    };
  }

  // src/application/session/flows.ts
  function ZZ(z) {
    let Y = { CLOSE: "disposed" }, X = { RESET: "cancelled", FINISH: "done" };
    return {
      createView: z("new", {
        new: { LOCAL: "local", DELAY: "delay" },
        local: Y,
        delay: { TIMER: "reading", ...Y },
        reading: { JOIN: "subscribed", RESULT: "settled", ...Y },
        subscribed: { RESULT: "settled", ...Y },
        settled: Y,
        disposed: {}
      }),
      createJob: z("queued", {
        queued: { START: "working", RESET: "cancelled" },
        working: { ARM: "interruptible", LEAVE: "draining", ...X },
        yielding: { REQUEUE: "queued", ...X },
        interruptible: { YIELD: "yielding", DISARM: "working", LEAVE: "grace", ...X },
        grace: { RETURN: "interruptible", DISARM: "draining", ABORT: "cancelled", ...X },
        draining: { RETURN: "working", ARM: "grace", ...X },
        cancelled: {},
        done: {}
      })
    };
  }

  // src/domain/value_objects/lifetime.ts
  function bz(z) {
    return Number.isFinite(z) ? Object.freeze({ expiresAt: z }) : null;
  }
  var Ez = Object.freeze({ expiresAt: 0 });
  function YY(z) {
    return Number.isFinite(z) ? Object.freeze({ notBefore: z }) : null;
  }
  function hY(z) {
    return z.expiresAt === Ez.expiresAt;
  }
  function yY(z, Y) {
    return z.expiresAt > Y;
  }
  function $Z(z, Y) {
    return z !== null && z.notBefore > Y;
  }

  // src/domain/value_objects/rating_source.ts
  var y = Object.freeze(["imdb", "kp"]);

  // src/domain/value_objects/ratings.ts
  function x(z) {
    return l(z);
  }
  function l(z) {
    return Object.freeze(Object.fromEntries(y.map((Y) => [Y, z(Y)])));
  }
  var a = x(() => null);
  function vY(z, Y) {
    return Y.every((X) => z[X] !== null);
  }
  function Yz(z) {
    return y.every((Y) => z[Y] === null);
  }
  function GZ(z, Y) {
    return vY(z, y.filter((X) => Y[X]));
  }
  function Dz(z, Y) {
    return l((X) => Y[X] ? z[X] : null);
  }

  // src/domain/value_objects/ratings_policy.ts
  var gY = 86400000, f6 = Object.freeze({
    completeWith: y,
    completeLookupMs: 7 * gY,
    incompleteLookupMs: gY,
    cardSeedMs: 7 * gY,
    failedLookupBackoffMs: 300000
  });
  function JZ(z) {
    return Object.freeze({ ...f6, completeWith: Object.freeze([...z]) });
  }
  function NZ(z, Y) {
    return z.completeWith.every((X) => Y.includes(X));
  }
  function mY(z, Y) {
    return vY(Y, z.completeWith);
  }
  function WZ(z, Y, X) {
    return bz(X + (mY(z, Y) ? z.completeLookupMs : z.incompleteLookupMs)) ?? Ez;
  }
  function HZ(z, Y) {
    return bz(Y + z.cardSeedMs) ?? Ez;
  }
  function VZ(z, Y) {
    return YY(Y + z.failedLookupBackoffMs);
  }

  // src/domain/value_objects/source_selection.ts
  function BZ(z) {
    return y.some((Y) => z[Y]);
  }

  // src/application/dto/poster_query.ts
  function Kz(z) {
    return z.media !== null && BZ(z.selection);
  }
  function XY(z, Y, X) {
    if (!X || !z.media || !Y?.media || T(z.media) !== T(Y.media))
      return z;
    let Z = x(($) => X[$] && Y.card[$] === z.card[$] ? null : z.card[$]);
    return { ...z, card: Z };
  }

  // src/application/mappers/contract_sources.ts
  var UZ = Object.freeze(["imdb", "kp"]);

  // src/application/mappers/displayed_ratings_mapper.ts
  function pY(z, Y = null) {
    return Object.fromEntries(UZ.map((X) => [X, z[X] ?? Y?.[X] ?? null]));
  }

  // src/domain/value_objects/score.ts
  function r(z) {
    if (typeof z !== "number" && typeof z !== "string")
      return null;
    let Y = String(z).trim().replace(",", ".");
    if (!/^\d+(?:\.\d+)?$/.test(Y))
      return null;
    let X = Number(Y);
    return X >= 1 && X <= 10 ? X.toFixed(1) : null;
  }

  // src/application/mappers/poster_query_mapper.ts
  function ZY(z, Y, X) {
    return {
      media: z && YZ({ type: z.type, tmdbId: z.tmdbId, catalogId: z.catalogId, catalog: z.catalog }, X),
      card: x((Z) => r(z?.[Z])),
      selection: { imdb: Y.imdb, kp: Y.kp },
      enrich: Y.enrich
    };
  }
  function AZ(z, Y) {
    if (z?.catalog && !Y.includes(z.catalog))
      return null;
    return r(z?.voteAverage);
  }
  function QZ(z, Y) {
    if (!z?.inline)
      return null;
    return Dz(x((X) => r(z.inline?.[X])), Y.selection);
  }
  function EZ(z, Y, X) {
    return JSON.stringify([
      z.media && T(z.media),
      ...y.map((Z) => [z.card[Z], z.selection[Z]]),
      z.enrich,
      Y,
      X
    ]);
  }

  // src/application/facade/poster_ratings_service.ts
  function k6(z) {
    return {
      get pending() {
        return z.pending;
      },
      redraw: () => z.redraw(),
      dispose: () => z.dispose()
    };
  }
  function DZ(z, Y, X, Z) {
    return {
      prepare($, G, J) {
        let N = ZY($, G, Z.tmdbCatalogs), W = AZ($, Z.tmdbCatalogs), H = QZ($, N), V = z(N, J ? ZY(J, G, Z.tmdbCatalogs) : void 0);
        return {
          observation: Kz(N) ? $ : J ?? null,
          tmdb: W,
          signature: EZ(N, W, H),
          preview: () => pY(V.preview(), H),
          refreshes: V.refreshes,
          keeps: (B) => V.keeps(B),
          start: (B) => k6(V.start({
            show: (K) => B.show(pY(K, H)),
            isCurrent: () => B.isCurrent(),
            priority: () => B.priority?.() ?? "visible"
          }))
        };
      },
      preload($, G, J) {
        let N = (W) => ZY(W, G, Z.tmdbCatalogs);
        return X($.map(N), J?.map(N));
      },
      clear: Y
    };
  }

  // src/application/session/cache_epoch.ts
  function KZ() {
    let z = 0;
    return {
      advance() {
        z++;
      },
      ticket() {
        let Y = z;
        return { valid: () => Y === z };
      }
    };
  }

  // src/application/session/persistence_order.ts
  function LZ() {
    let z = /* @__PURE__ */ new Map, Y = Promise.resolve(), X = Y;
    function Z($) {
      let G = Y.then($);
      return Y = G.catch(() => {}), G;
    }
    return {
      readable: ($) => z.get($) ?? X,
      write($, G) {
        let J = Z(G), N = Y;
        return z.set($, N), N.then(() => {
          if (z.get($) === N)
            z.delete($);
        }), J;
      },
      reset($) {
        z.clear();
        let G = Z($);
        return X = Y, G;
      }
    };
  }

  // src/application/session/lookup_holds.ts
  function OZ(z) {
    let Y = /* @__PURE__ */ new Map;
    return {
      hold(X) {
        let Z = T(X), $ = Y.get(Z) ?? /* @__PURE__ */ new Set;
        Y.set(Z, $);
        let G = () => {
          if (!$.delete(G) || $.size || Y.get(Z) !== $)
            return;
          Y.delete(Z), z(Z);
        };
        return $.add(G), G;
      },
      has: (X) => Y.has(X),
      clear() {
        Y.clear();
      }
    };
  }

  // src/application/session/lookup_priority.ts
  function $Y(z) {
    let Y = 0;
    for (let X of z.listeners.values()) {
      let Z = X();
      if (Z === "detail")
        return 2;
      if (Z === "visible")
        Y = 1;
    }
    return Y;
  }
  var b6 = 6;
  function _Z() {
    let z = 0;
    return {
      next(Y) {
        let X, Z, $ = -1;
        for (let G of Y) {
          if (G.running)
            continue;
          X ??= G;
          let J = $Y(G);
          if (J > $)
            $ = J, Z = G;
          if ($ === 2 || z >= b6)
            break;
        }
        if (!X)
          return;
        if (Z === X)
          z = 0;
        else
          z++;
        return Z;
      },
      reset() {
        z = 0;
      }
    };
  }

  // src/application/session/lookup_admission.ts
  var hz = 2;
  function h6(z, Y, X) {
    let Z = X(), $;
    return {
      id: z,
      attempt: { id: z, sequence: Y },
      listeners: /* @__PURE__ */ new Map,
      yielded: !1,
      interrupt: void 0,
      flow: Z,
      release: void 0,
      get running() {
        return !["queued", "done", "cancelled"].includes(Z.state());
      },
      get discarded() {
        return Z.state() === "cancelled";
      },
      wait() {
        return new Promise((G) => {
          $ = G;
        });
      },
      resume() {
        $?.(), $ = void 0;
      }
    };
  }
  function PZ(z, Y, X) {
    let Z = /* @__PURE__ */ new Map, $ = _Z(), G = 0, J = X(hz), N = 0;
    function W() {
      if (N > hz)
        return;
      N++;
      let V = G;
      J.add(async () => {
        let B = $.next(Z.values());
        if (!B)
          return;
        B.flow.send("START"), await new Promise((K) => {
          B.release = K, B.resume();
        });
      }).catch(() => {
        let B = [...Z.values()].find((K) => !K.running && K.attempt.sequence <= V);
        if (B)
          H(B);
        z.report({ code: "ratings_lookup.failed" });
      }).finally(() => {
        if (N--, N < hz && [...Z.values()].some((B) => !B.running))
          W();
      });
    }
    function H(V) {
      if (Z.get(V.id) === V)
        Z.delete(V.id);
      V.flow.send("RESET"), V.flow.stop(), V.listeners.clear(), V.resume();
    }
    return {
      current: (V) => Z.get(V),
      reserve(V, B) {
        let K = Z.get(V), L = K ?? h6(V, ++G, Y), E = {};
        if (K)
          L.flow.send("RETURN"), z.measure?.("joined");
        if (Z.set(V, L), L.listeners.set(E, () => {
          try {
            return B();
          } catch {
            return z.report({ code: "view.failed" }), L.listeners.set(E, () => "background"), "background";
          }
        }), !K)
          W();
        return { entry: E, task: L };
      },
      discard: H,
      preferDetail(V, B) {
        if (V.running || $Y(V) !== 2)
          return;
        let K = [...Z.values()].filter((E) => E.running);
        if (K.length < hz || K.some((E) => E.flow.state() === "yielding"))
          return;
        let L = K.find((E) => !E.yielded && E.flow.state() === "interruptible" && E.interrupt && !B(E.id) && $Y(E) === 0);
        if (!L?.interrupt)
          return;
        L.yielded = !0, L.flow.send("YIELD"), z.measure?.("preempted"), L.interrupt();
      },
      requeue(V) {
        V.interrupt = void 0, V.flow.send("REQUEUE"), V.release?.(), V.release = void 0, W();
      },
      finish(V) {
        if (Z.get(V.id) === V)
          Z.delete(V.id);
        if (!V.discarded)
          V.flow.send("FINISH"), V.flow.stop();
        V.release?.(), V.release = void 0;
      },
      clear() {
        $.reset();
        for (let V of Z.values())
          H(V);
      }
    };
  }

  // src/application/session/listener_delivery.ts
  async function Lz(z, Y, X) {
    try {
      await z(Y);
    } catch {
      X.report({ code: "view.failed" });
    }
  }

  // src/application/session/refresh_queue.ts
  function FZ(z, Y, X, Z, $) {
    let G = PZ(Y, Z, $), J = OZ(N);
    function N(H) {
      let V = G.current(H);
      if (!V || V.listeners.size || J.has(H))
        return;
      if (!V.running) {
        G.discard(V), X.cancel(V.attempt);
        return;
      }
      V.flow.send("LEAVE"), Promise.resolve().then(() => {
        if (G.current(H) !== V || V.listeners.size || J.has(H) || !V.interrupt || V.flow.state() !== "grace")
          return;
        G.discard(V), X.cancel(V.attempt);
      });
    }
    function W(H, V, B, K = () => "visible") {
      let L = T(H), E = z.ticket(), U = G.reserve(L, K), O = U.entry, A = U.task;
      if (!A.running)
        Promise.resolve().then(() => G.preferDetail(A, J.has));
      let _ = () => E.valid() && G.current(L) === A, Q = () => _() && (A.listeners.size > 0 || J.has(L)), P = X.run(A.attempt, async (R) => {
        R(() => A.interrupt?.());
        let f = () => B(Q, (q) => {
          if (!_())
            return q(), () => {};
          if (A.interrupt = q, A.flow.send("ARM"), !Q())
            N(L);
          return () => {
            if (A.interrupt === q) {
              if (A.interrupt = void 0, !A.discarded)
                A.flow.send("DISARM");
            }
          };
        });
        try {
          for (;; ) {
            if (!A.running)
              await A.wait();
            if (!_())
              throw new d("cancelled");
            let q = await f();
            if (A.flow.state() !== "yielding" || !Q())
              return q;
            G.requeue(A);
          }
        } catch (q) {
          if (_())
            Y.report({ code: "ratings_lookup.failed" });
          throw q;
        } finally {
          G.finish(A);
        }
      }), F = !0;
      return P.then((R) => {
        if (F && E.valid() && !A.discarded)
          Lz(V, R, Y);
      }, () => {}).finally(() => {
        F = !1, A.listeners.delete(O);
      }), () => {
        if (!F)
          return;
        if (F = !1, A.listeners.delete(O), G.current(L) === A)
          N(L);
      };
    }
    return {
      subscribe: W,
      hold: J.hold,
      joinRunning(H, V, B) {
        if (!G.current(T(H))?.running)
          return;
        return W(H, V, async () => {
          throw new d("failed");
        }, B);
      },
      clear() {
        J.clear(), G.clear(), X.clear();
      }
    };
  }

  // src/application/session/title_memory.ts
  function IZ(z, Y = 1000) {
    let X = /* @__PURE__ */ new Set, Z = /* @__PURE__ */ new Map;
    function $(G) {
      if (X.size <= Y)
        return;
      for (let J of X) {
        if (J === G || Z.has(J))
          continue;
        if (z.remove(J), X.delete(J), X.size <= Y)
          break;
      }
    }
    return {
      get: (G) => z.get(G),
      put(G, J) {
        z.put(G, J), X.delete(G), X.add(G), $(G);
      },
      hold(G) {
        let J = !0;
        return Z.set(G, (Z.get(G) ?? 0) + 1), () => {
          if (!J)
            return;
          J = !1;
          let N = (Z.get(G) ?? 1) - 1;
          if (N)
            Z.set(G, N);
          else
            Z.delete(G);
          $();
        };
      },
      clear() {
        X.clear(), z.clear();
      }
    };
  }

  // src/domain/value_objects/card_observation.ts
  function dY(z, Y) {
    return y.some((X) => Y[X] !== null && Y[X] !== z?.[X]);
  }
  function GY(z, Y, X) {
    return x((Z) => {
      let $ = X[Z];
      return $ !== null && $ !== Y?.[Z] ? $ : z[Z];
    });
  }
  function lY(z, Y) {
    return x((X) => Y[X] ?? z?.[X] ?? null);
  }

  // src/domain/value_objects/rating_changes.ts
  function RZ(z, Y, X) {
    return l((Z) => X[Z] === null || X[Z] === Y?.[Z] ? z[Z] : { revised: z[Z] !== null });
  }
  function jZ(z, Y, X, Z) {
    return l(($) => {
      let G = Y[$];
      if (!G || Z?.[$] != null)
        return z?.[$] ?? null;
      return { score: G, atStart: X[$] };
    });
  }
  function MZ(z, Y, X) {
    let { card: Z, lookup: $ } = X, G = Z ? GY(z, Y, Z) : z, J = l((W) => {
      let H = X.live[W];
      return H?.revised || Z?.[W] !== Y?.[W] ? H : null;
    }), N = x((W) => {
      let H = $?.[W];
      if (H && (!J[W] || J[W] === H.atStart))
        return H.score;
      return (J[W]?.revised ? Z?.[W] : null) ?? G[W];
    });
    return { live: J, ratings: N };
  }
  function TZ(z, Y, X, Z) {
    return x(($) => {
      if (Z?.[$] != null || Y[$] && Y[$] !== X[$])
        return null;
      return z[$];
    });
  }

  // src/domain/entities/rated_title.ts
  class t {
    state;
    live = l(() => null);
    lookupScores = null;
    constructor(z) {
      this.state = z;
    }
    static unseen(z) {
      return new t({ key: z, ratings: a, freshness: Ez, retry: null, partialCard: !1, lastCard: null, coverage: [] });
    }
    static restore(z) {
      return new t(z);
    }
    get key() {
      return this.state.key;
    }
    get ratings() {
      return this.state.ratings;
    }
    snapshot() {
      return this.state;
    }
    withCard(z) {
      return GY(this.state.ratings, this.state.lastCard, z);
    }
    isCurrent(z, Y) {
      return yY(this.state.freshness, z) && NZ(Y, this.state.coverage);
    }
    lookupVerdict(z, Y) {
      if ($Z(this.state.retry, z))
        return "backoff";
      return !this.state.partialCard && this.isCurrent(z, Y) ? "fresh" : "due";
    }
    satisfies(z, Y, X, Z) {
      if (!this.isCurrent(X, Z) || dY(this.state.lastCard, z))
        return !1;
      return !this.state.partialCard || GZ(this.state.ratings, Y);
    }
    beginLookup() {
      return { live: this.live, card: this.state.lastCard, partialCard: this.state.partialCard, freshness: this.state.freshness };
    }
    observeCard(z, Y, X) {
      if (!dY(this.state.lastCard, z))
        return !1;
      let Z = this.withCard(z);
      this.live = RZ(this.live, this.state.lastCard, z);
      let $ = hY(this.state.freshness) && Yz(this.state.ratings);
      return this.state = {
        ...this.state,
        ratings: Z,
        lastCard: lY(this.state.lastCard, z),
        freshness: $ ? HZ(X, Y) : this.state.freshness,
        coverage: $ ? X.completeWith : this.state.coverage,
        partialCard: ($ || this.state.partialCard) && !mY(X, Z)
      }, !0;
    }
    completeLookup(z, Y, X, Z) {
      let $ = Y.partialCard && yY(Y.freshness, X), { ratings: G, lastCard: J } = this.state, N = $ ? Y.card : null, W = TZ(z, this.live, Y.live, N);
      this.state = {
        key: this.state.key,
        ratings: x((H) => W[H] ?? G[H] ?? J?.[H] ?? null),
        freshness: WZ(Z, z, X),
        retry: null,
        partialCard: !1,
        lastCard: J,
        coverage: Z.completeWith
      }, this.lookupScores = jZ(this.lookupScores, z, Y.live, N);
    }
    changes() {
      let { lastCard: z, freshness: Y, coverage: X, retry: Z } = this.state;
      if (!z && !this.lookupScores && !Z)
        return null;
      return { live: this.live, card: z, lookup: this.lookupScores, freshness: Y, coverage: X, retry: Z };
    }
    reconcile(z) {
      let Y = this.state, { card: X, lookup: Z } = z, { live: $, ratings: G } = MZ(Y.ratings, Y.lastCard, z);
      this.live = $;
      let J = hY(Y.freshness) && Yz(Y.ratings) && !!X, N = Z || J ? z.coverage : Y.coverage;
      this.state = {
        ...Y,
        ratings: G,
        coverage: N,
        freshness: Z || J ? z.freshness : Y.freshness,
        retry: Z ? z.retry : z.retry ?? Y.retry,
        lastCard: X ? lY(Y.lastCard, X) : Y.lastCard,
        partialCard: !Z && (J || Y.partialCard) && N.some((W) => G[W] === null)
      };
    }
    failLookup(z, Y) {
      this.state = { ...this.state, retry: VZ(Y, z) };
    }
  }

  // src/application/ports/errors/port_error.ts
  class Xz extends Error {
    kind;
    reason;
    constructor(z, Y) {
      super(z);
      this.kind = z;
      this.reason = Y;
    }
    code() {
      return this.port + "." + this.kind;
    }
  }

  // src/application/ports/external/ratings_source.ts
  class j extends Xz {
    port = "ratings_source";
    name = "RatingsSourceError";
  }

  // src/application/session/diagnostic_events.ts
  function yz(z, Y) {
    if (!(z instanceof Xz))
      return { code: Y };
    if (z instanceof j)
      return { code: z.code() };
    let X = z.reason instanceof Error ? z.reason.message : void 0;
    return X ? { code: z.code(), detail: X } : { code: z.code() };
  }

  // src/application/session/title_recovery.ts
  function xZ(z) {
    let Y = /* @__PURE__ */ new WeakMap;
    function X(Z) {
      Y.set(Z, "provisional");
    }
    return {
      protect: X,
      needsRead(Z, $) {
        return $ ? Y.get($) === "provisional" : z.has(Z);
      },
      canSave(Z, $) {
        if (z.has(Z))
          X($);
        if (Y.get($) === "provisional")
          return !1;
        return Y.delete($), !0;
      },
      recovered(Z, $, G) {
        if (z.readable(Z), !G)
          return;
        let J = G.changes();
        if (J)
          $.reconcile(J);
        Y.set($, J ? "merged" : "restored");
      },
      finish(Z) {
        let $ = Y.get(Z);
        if ($ === "merged" || $ === "restored")
          return Y.delete(Z), $;
        return null;
      }
    };
  }

  // src/application/session/title_updates.ts
  function y6(z, Y) {
    let X = z(), Z = /* @__PURE__ */ new Set, $ = [], G = !1;
    return {
      listen(J) {
        let N = X.listen((W) => {
          Lz(J, W, Y);
        });
        return Z.add(N), () => {
          if (Z.delete(N))
            N();
        };
      },
      get empty() {
        return !Z.size;
      },
      publish(J) {
        if ($.push(J), G)
          return;
        G = !0;
        try {
          for (let N of $)
            X.send(N);
        } finally {
          $.length = 0, G = !1;
        }
      },
      clear() {
        $.length = 0;
        for (let J of Z)
          J();
        Z.clear();
      }
    };
  }
  function SZ(z, Y, X) {
    let Z = /* @__PURE__ */ new Map;
    return {
      hold($, G) {
        let J = T($), N = z.hold(J);
        if (!G)
          return N;
        let W = Z.get(J) ?? y6(X, Y);
        Z.set(J, W);
        let H = W.listen(G);
        return () => {
          if (H(), N(), W.empty && Z.get(J) === W)
            Z.delete(J);
        };
      },
      publish($, G) {
        Z.get($)?.publish(G);
      },
      clear() {
        for (let $ of Z.values())
          $.clear();
        Z.clear();
      }
    };
  }

  // src/application/session/title_store.ts
  var v6 = Object.freeze({ status: "unavailable" });
  function CZ(z) {
    let { repository: Y, epoch: X, memory: Z, unreadable: $, order: G, diagnostics: J } = z, N = SZ(Z, J, z.openChannel), { reads: W } = z, H = xZ($), V = (E) => Z.get(T(E));
    function B(E) {
      let U = T(E.key);
      if (Z.put(U, E), H.canSave(U, E))
        W.cancel(U), G.write(U, () => Y.save(E)).catch((O) => J.report(yz(O, "ratings_storage.failed")));
      N.publish(U, E.ratings);
    }
    function K(E) {
      let U = T(E), O = V(E);
      if (O && !H.needsRead(U, O))
        return Promise.resolve(O);
      let A = X.ticket();
      return W.run(U, async (_) => {
        let Q = !1;
        if (_(() => {
          Q = !0;
        }), await G.readable(U), Q || !A.valid())
          return null;
        J.measure?.("diskReads");
        let P = await Y.find(E).catch(() => v6);
        if (Q || !A.valid())
          return null;
        if (P.status === "unavailable") {
          if ($.mark(U))
            J.report({ code: "ratings_storage.read_unavailable" });
          return null;
        }
        if (P.status === "found")
          J.measure?.("diskHits");
        let F = P.status === "found" ? P.title : t.unseen(E);
        return H.recovered(U, F, V(E) ?? O), Z.put(U, F), F;
      }).catch((_) => {
        if (!(_ instanceof d && _.kind === "cancelled") && $.mark(U))
          J.report({ code: "ratings_storage.read_unavailable" });
        return A.valid() ? V(E) ?? null : null;
      });
    }
    async function L(E) {
      let U = X.ticket(), O = await K(E), A = V(E) ?? O;
      if (A)
        return A;
      let _ = t.unseen(E);
      if (H.protect(_), U.valid())
        Z.put(T(E), _);
      return _;
    }
    return {
      peek: V,
      current: V,
      load: K,
      acquire: L,
      save: B,
      needsRecovery: (E) => H.needsRead(T(E), V(E)),
      finishRecovery(E) {
        let U = H.finish(E);
        if (U === "merged")
          B(E);
        else if (U === "restored")
          N.publish(T(E.key), E.ratings);
      },
      hold: N.hold,
      clear() {
        return Z.clear(), W.clear(), N.clear(), $.clear(), G.reset(() => Y.clear());
      }
    };
  }

  // src/application/session/unreadable_titles.ts
  function qZ(z = 1000) {
    let Y = /* @__PURE__ */ new Set;
    return {
      mark(X) {
        if (Y.has(X))
          return !1;
        Y.add(X);
        let Z = Y.values().next();
        if (Y.size > z && !Z.done)
          Y.delete(Z.value);
        return !0;
      },
      readable(X) {
        Y.delete(X);
      },
      has: (X) => Y.has(X),
      clear() {
        Y.clear();
      }
    };
  }

  // src/application/use_cases/ratings/clear_ratings_cache.ts
  function wZ(z, Y, X, Z) {
    return () => {
      return z.advance(), Z(), Y.clear(), X.clear();
    };
  }

  // src/application/use_cases/ratings/prefetch_window.ts
  function fZ(z, Y, X) {
    let Z = 0, $ = 0, G = 0, J = 0, N = [];
    return {
      next() {
        if ($ < 8 && J < N.length)
          return N[J++];
        while (Z < z.length) {
          let W = z[Z++];
          if ($ < 8 || X(W))
            return W;
          if (++G === 4 || Z === z.length)
            return G = 0, Y.measure?.("probes"), W;
          N.push(W), Y.measure?.("deferred");
        }
      },
      feedback(W) {
        if (Y.measure?.("backgroundSamples"), W)
          Y.measure?.("backgroundUseful"), $ = G = 0;
        else
          $++;
      },
      start(W, H) {
        let V = async () => {
          while (H()) {
            let B = this.next();
            if (!B)
              return;
            try {
              await W(B);
            } catch {
              Y.report({ code: "ratings_lookup.failed" });
            }
          }
        };
        for (let B = 0;B < 4; B++)
          V();
      }
    };
  }

  // src/application/dto/title_ratings.ts
  function JY(z, Y) {
    return y.every((X) => z[X] === Y[X]);
  }
  function m(z) {
    return l((Y) => z[Y]);
  }
  function Zz(z, Y) {
    return Dz(z, Y);
  }

  // src/application/use_cases/ratings/preload_ratings.ts
  function kZ(z) {
    let Y = /* @__PURE__ */ new Map;
    for (let X of z) {
      if (!Kz(X))
        continue;
      let Z = T(X.media), $ = Y.get(Z);
      Y.set(Z, $ ? {
        ...$,
        card: x((G) => $.card[G] ?? X.card[G])
      } : X);
    }
    return Y;
  }
  function bZ(z, Y, X, Z, $, G, J) {
    return (N, W) => {
      let H = W && kZ(W), V = kZ(N), B = /* @__PURE__ */ new Set, K = Z.open(B), L = [];
      for (let [U, O] of V) {
        let { media: A, enrich: _, selection: Q } = O, P = z.peek(A), F = XY(O, H?.get(U), P?.ratings).card;
        if (P?.satisfies(F, Q, $.now(), G) && !z.needsRecovery(A))
          continue;
        let R = _ && X.joinRunning?.(A, () => {}, () => "background");
        if (R)
          K.add(R);
        B.add(U), L.push({ ...O, card: F, enrich: _ && !R, initial: P?.ratings });
      }
      let E = fZ(L, J, (U) => !U.enrich || !Yz(U.card));
      return E.start(async ({ media: U, card: O, enrich: A, selection: _, initial: Q }) => {
        B.delete(T(U));
        let P = z.peek(U)?.ratings, F = P === Q ? O : x((f) => P?.[f] && P[f] !== Q?.[f] ? null : O[f]), R = await Y(U, F);
        if (!K.active() || !A || z.peek(U)?.satisfies(F, _, $.now(), G))
          return;
        await new Promise((f) => {
          let q = X(U, (Nz) => {
            if (S(), K.active() && z.peek(U)?.lookupVerdict($.now(), G) === "fresh")
              E.feedback(!JY(Zz(R, _), Zz(Nz, _)));
            f();
          }, () => "background"), S = K.add(() => {
            q(), f();
          });
        });
      }, K.active), K.close;
    };
  }

  // src/application/use_cases/ratings/observe_card.ts
  function hZ(z, Y, X, Z) {
    return async ($, G) => {
      let J = Y.ticket(), N = await z.acquire($);
      if (!J.valid())
        return m(a);
      let W = z.current($) ?? N;
      if (W.observeCard(G, X.now(), Z))
        z.save(W);
      else
        z.finishRecovery(W);
      return m(W.ratings);
    };
  }

  // src/application/use_cases/ratings/refresh_title_ratings.ts
  function yZ(z) {
    let { titles: Y, source: X, epoch: Z, clock: $, policy: G, diagnostics: J } = z;
    function N(K, L, E) {
      return J.report(yz(E, L)), K.failLookup($.now(), G), Y.save(K), m(K.ratings);
    }
    async function W(K, L, E) {
      let U = Z.ticket(), O = Y.current(K) ?? await Y.acquire(K);
      if (!U.valid() || O.lookupVerdict($.now(), G) !== "due" || !L())
        return m(O.ratings);
      let A = O.beginLookup(), _ = !1, Q = E && ((R) => E(() => {
        _ = !0, J.measure?.("cancelled"), R();
      })), P;
      try {
        P = { scores: await X.fetch(K, Q) };
      } catch (R) {
        P = { error: R };
      }
      if (_ || !U.valid())
        return m(O.ratings);
      let F = Y.current(K) ?? O;
      if ("error" in P) {
        let R = P.error;
        if (R instanceof j && (R.kind === "cancelled" || R.kind === "rate_limited"))
          return m(F.ratings);
        if (!L())
          return J.report(yz(R, "ratings_source.failed")), m(F.ratings);
        return N(F, "ratings_source.failed", R);
      }
      try {
        J.measure?.(Yz(P.scores) ? "emptyResponses" : "withScores"), F.completeLookup(P.scores, A, $.now(), G);
      } catch (R) {
        return N(F, "ratings_lookup.failed", R);
      }
      return Y.save(F), m(F.ratings);
    }
    let H = (K, L, E) => {
      let U = $.now();
      return z.queue.subscribe(K, L, (O, A) => {
        return J.measure?.("queueMs", $.now() - U), J.measure?.("queueSamples"), W(K, O, A);
      }, E);
    }, { joinRunning: V, hold: B } = z.queue;
    return Object.assign(H, { joinRunning: V, hold: B });
  }

  // src/application/use_cases/ratings/show_poster_ratings.ts
  function vZ(z) {
    return (Y) => {
      let X = Y.media && z.peek(Y.media);
      return m(Dz(X ? X.withCard(Y.card) : Y.card, Y.selection));
    };
  }

  // src/application/session/interest.ts
  function gZ() {
    let z = [], Y = !0;
    return {
      get active() {
        return Y;
      },
      add(X) {
        if (Y)
          z.push(X);
        else
          X();
      },
      cancel() {
        Y = !1, z.splice(0).forEach((X) => X());
      }
    };
  }

  // src/application/use_cases/ratings/track_poster_ratings.ts
  var g6 = 300;
  function mZ(z) {
    let { titles: Y, epoch: X, clock: Z, scheduler: $, diagnostics: G } = z;
    function J(N) {
      return Y.peek(N.media)?.satisfies(N.card, N.selection, Z.now(), z.policy) === !0;
    }
    return (N, W) => {
      let H = W && N.media ? Y.peek(N.media)?.ratings : void 0, V = XY(N, W, H), B = Kz(V) ? V : null, K = !!B && Y.needsRecovery(B.media), L = B && (K || !J(B)) ? B : null, E = L !== null && V.enrich, U = X.ticket();
      return {
        preview: () => z.show(V),
        refreshes: E,
        keeps: (O) => O.pending || !E || !!B && J({ ...B, card: a }),
        start(O) {
          let A = z.createView();
          if (B)
            G.measure?.(L ? "trackedTitles" : "memoryHits");
          let _ = Z.now();
          A.send(E ? "DELAY" : "LOCAL");
          let Q = gZ();
          Q.add(() => {
            A.send("CLOSE"), A.stop();
          });
          let P = (k, Wz) => Lz(k, Wz, G), F, R;
          function f(k) {
            if (_ >= 0 && Object.values(k).some(Boolean))
              G.measure?.("firstScoreMs", Z.now() - _), G.measure?.("firstScoreSamples"), _ = -1;
            return R = k, O.show(k);
          }
          function q() {
            if (!U.valid() || !Q.active)
              return !1;
            try {
              if (O.isCurrent())
                return !0;
            } catch {
              G.report({ code: "view.failed" });
            }
            return Q.cancel(), !1;
          }
          function S(k) {
            if (!q())
              return;
            let Wz = F ?? k;
            if (!F || !R || !JY(Wz, R))
              return f(Wz);
          }
          let Nz;
          function GX(k = !1) {
            if (!L)
              return;
            Nz = z.observe(L.media, k ? a : L.card), Nz.then((Wz) => U.valid() ? P(S, Zz(Wz, L.selection)) : void 0);
          }
          let mz = {
            get pending() {
              return U.valid() && ["delay", "reading", "subscribed"].includes(A.state());
            },
            redraw() {
              if (!U.valid() || !Q.active)
                return;
              if (Nz && L && Y.needsRecovery(L.media))
                GX(!0);
              P(f, F ?? z.show(V));
            },
            dispose() {
              Q.cancel();
            }
          };
          if (V.media && U.valid())
            Q.add(Y.hold(V.media, (k) => {
              return F = Zz(k, V.selection), S(F);
            }));
          if (mz.redraw(), !L || !U.valid())
            return mz;
          let { media: LY, selection: c0 } = L;
          if (GX(), !E)
            return mz;
          let JX = (k) => {
            return A.send("RESULT"), S(Zz(k, c0));
          }, OY = z.refresh.hold?.(LY);
          if (OY)
            Q.add(OY);
          return Q.add($.after(g6, () => {
            if (!q())
              return;
            A.send("TIMER"), Nz?.then(() => {
              if (!q())
                return;
              let k = !1;
              if (z.covers?.(LY))
                try {
                  k = O.priority?.() === "background";
                } catch {
                  G.report({ code: "view.failed" });
                }
              if (J(L) || k)
                P(JX, z.show({ ...V, card: a }));
              else if (A.send("JOIN"), A.state() === "subscribed")
                Q.add(z.refresh(LY, JX, O.priority));
            }).finally(OY);
          })), mz;
        }
      };
    };
  }

  // src/application/composition/compose_poster_ratings.ts
  function m6(z) {
    let { repository: Y, source: X, clock: Z, scheduler: $, diagnostics: G } = z, J = JZ(X.provides), N = KZ(), W = CZ({
      repository: Y,
      epoch: N,
      diagnostics: G,
      openChannel: z.openChannel,
      reads: z.queries.requests(),
      memory: IZ(z.queries.records()),
      unreadable: qZ(),
      order: LZ()
    }), { createView: H, createJob: V } = ZZ(z.lifecycle), B = FZ(N, G, z.queries.requests(), V, z.dispatch), K = hZ(W, N, Z, J), L = yZ({ titles: W, queue: B, source: X, epoch: N, clock: Z, policy: J, diagnostics: G }), E = vZ(W), U = XZ(N), O = mZ({
      covers: U.covers,
      createView: H,
      titles: W,
      epoch: N,
      clock: Z,
      policy: J,
      scheduler: $,
      diagnostics: G,
      show: E,
      observe: K,
      refresh: L
    }), A = wZ(N, B, W, U.reset), _ = bZ(W, K, L, U, Z, J, G);
    return { service: DZ(O, A, _, { tmdbCatalogs: z.tmdbCatalogs }), titles: W, observe: K, refresh: L, show: E, clear: A };
  }
  function pZ(z) {
    return m6(z).service;
  }

  // src/infrastructure/external/cub/cub_transport.ts
  var Oz = 6000;

  class _z extends Error {
  }

  // src/infrastructure/external/cub/retry_after.ts
  class $z extends j {
    waitMs;
    constructor(z) {
      super("rate_limited");
      this.waitMs = z;
    }
  }
  function p6(z, Y) {
    if (typeof z !== "string")
      return;
    let X = z.trim();
    if (/^\d+$/.test(X)) {
      let N = Number(X) * 1000;
      return Number.isSafeInteger(N + Y) ? N : void 0;
    }
    let Z = /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/, $ = /^[A-Z][a-z]+, \d{2}-[A-Z][a-z]{2}-\d{2} \d{2}:\d{2}:\d{2} GMT$/, G = /^[A-Z][a-z]{2} [A-Z][a-z]{2} [ \d]\d \d{2}:\d{2}:\d{2} \d{4}$/;
    if (!Z.test(X) && !$.test(X) && !G.test(X))
      return;
    let J = Date.parse(G.test(X) ? X + " GMT" : X);
    return Number.isFinite(J) ? Math.max(0, J - Y) : void 0;
  }
  function NY(z, Y) {
    if (z !== 429)
      return new j("transport");
    try {
      return new $z(p6(Y(), Date.now()));
    } catch {
      return new $z(void 0);
    }
  }

  // node_modules/limiter/dist/esm/RequestQueue.js
  class vz {
    tail;
    run(z) {
      let Y = this.tail ? this.tail.then(z) : z(), X = Y.then(() => {
        return;
      }, () => {
        return;
      });
      return this.tail = X, X.then(() => {
        if (this.tail === X)
          this.tail = void 0;
      }), Y;
    }
  }

  // node_modules/limiter/dist/esm/clock.js
  function Gz() {
    return performance.now();
  }
  function WY(z) {
    return new Promise((Y) => setTimeout(Y, Math.min(2147483647, Math.max(1, Math.ceil(z)))));
  }

  // node_modules/limiter/dist/esm/TokenBucket.js
  class Pz {
    requests = new vz;
    bucketSize;
    tokensPerInterval;
    interval;
    parentBucket;
    content;
    lastDrip;
    constructor({ bucketSize: z, tokensPerInterval: Y, interval: X, parentBucket: Z }) {
      if (c(z, "bucketSize"), c(Y, "tokensPerInterval"), this.bucketSize = z, this.tokensPerInterval = Y, typeof X === "string")
        switch (X) {
          case "sec":
          case "second":
            this.interval = 1000;
            break;
          case "min":
          case "minute":
            this.interval = 60000;
            break;
          case "hr":
          case "hour":
            this.interval = 3600000;
            break;
          case "day":
            this.interval = 86400000;
            break;
          default:
            throw Error("Invalid interval " + X);
        }
      else
        this.interval = X;
      if (!Number.isFinite(this.interval) || this.interval <= 0)
        throw RangeError("interval must be a finite positive number of milliseconds");
      this.parentBucket = Z, this.content = 0, this.lastDrip = Gz();
    }
    async removeTokens(z) {
      return c(z, "count"), this.getWaitTime(z), this.requests.run(async () => {
        while (!0) {
          if (this.tryRemoveTokens(z))
            return this.remainingTokens();
          await WY(Math.max(1, this.getWaitTime(z)));
        }
      });
    }
    getWaitTime(z) {
      c(z, "count");
      let Y = 0;
      for (let X of uY(this)) {
        if (z > X.bucketSize)
          throw RangeError(`Requested tokens ${z} exceeds bucket size ${X.bucketSize}`);
        if (X.drip(), z > X.content)
          Y = Math.max(Y, Math.ceil((z - X.content) / (X.tokensPerInterval / X.interval)));
      }
      return Y;
    }
    remainingTokens() {
      if (!this.parentBucket)
        return this.bucketSize === 0 ? Number.POSITIVE_INFINITY : this.content;
      let z = Number.POSITIVE_INFINITY;
      for (let Y of uY(this))
        z = Math.min(z, Y.content);
      return z;
    }
    tryRemoveTokens(z) {
      if (c(z, "count"), this.bucketSize === 0)
        return !0;
      if (!this.parentBucket) {
        if (z > this.bucketSize)
          return !1;
        if (this.drip(), z > this.content)
          return !1;
        return this.content -= z, !0;
      }
      let Y = uY(this);
      for (let X of Y) {
        if (z > X.bucketSize)
          return !1;
        if (X.drip(), z > X.content)
          return !1;
      }
      for (let X of Y)
        X.content -= z;
      return !0;
    }
    drip() {
      if (this.tokensPerInterval === 0) {
        let G = this.content;
        return this.content = this.bucketSize, this.content > G;
      }
      let z = Gz(), Y = Math.max(z - this.lastDrip, 0);
      this.lastDrip = z;
      let X = this.tokensPerInterval / this.interval, Z = Number.isFinite(X) ? Y * X : Y * this.tokensPerInterval / this.interval, $ = this.content;
      return this.content = Math.min(this.content + Z, this.bucketSize), Math.floor(this.content) > Math.floor($);
    }
  }
  function c(z, Y) {
    if (!Number.isFinite(z) || z < 0 || z > Number.MAX_SAFE_INTEGER)
      throw RangeError(`${Y} must be a finite non-negative number no greater than Number.MAX_SAFE_INTEGER`);
  }
  function uY(z) {
    let Y = [], X = /* @__PURE__ */ new Set;
    for (let Z = z;Z && Z.bucketSize !== 0; Z = Z.parentBucket) {
      if (X.has(Z))
        throw Error("Circular parentBucket hierarchy");
      X.add(Z), Y.push(Z);
    }
    return Y;
  }

  // node_modules/limiter/dist/esm/RateLimiter.js
  class dZ {
    requests = new vz;
    tokenBucket;
    curIntervalStart;
    tokensThisInterval;
    fireImmediately;
    constructor({ tokensPerInterval: z, interval: Y, fireImmediately: X }) {
      this.tokenBucket = new Pz({
        bucketSize: z,
        tokensPerInterval: z,
        interval: Y
      }), this.tokenBucket.content = z, this.curIntervalStart = Gz(), this.tokensThisInterval = 0, this.fireImmediately = X ?? !1;
    }
    async removeTokens(z) {
      if (c(z, "count"), z > this.tokenBucket.bucketSize)
        throw RangeError(`Requested tokens ${z} exceeds maximum tokens per interval ${this.tokenBucket.bucketSize}`);
      if (this.fireImmediately)
        return this.tryRemoveTokens(z) ? this.tokenBucket.content : -1;
      return this.requests.run(async () => {
        while (!0) {
          if (this.tryRemoveTokens(z))
            return this.tokenBucket.content;
          await WY(this.getWaitTime(z));
        }
      });
    }
    tryRemoveTokens(z) {
      if (c(z, "count"), z > this.tokenBucket.bucketSize)
        return !1;
      let Y = Gz();
      if (Y < this.curIntervalStart || Y - this.curIntervalStart >= this.tokenBucket.interval)
        this.curIntervalStart = Y, this.tokensThisInterval = 0;
      if (z > this.tokenBucket.tokensPerInterval - this.tokensThisInterval)
        return !1;
      let X = this.tokenBucket.tryRemoveTokens(z);
      if (X)
        this.tokensThisInterval += z;
      return X;
    }
    getWaitTime(z) {
      if (c(z, "count"), z > this.tokenBucket.bucketSize)
        throw RangeError(`Requested tokens ${z} exceeds maximum tokens per interval ${this.tokenBucket.bucketSize}`);
      let Y = this.tokenBucket.getWaitTime(z), X = Gz(), $ = X >= this.curIntervalStart && X - this.curIntervalStart < this.tokenBucket.interval && z > this.tokenBucket.tokensPerInterval - this.tokensThisInterval ? this.curIntervalStart + this.tokenBucket.interval - X : 0;
      return Math.max(0, Math.ceil($), Y);
    }
    getTokensRemaining() {
      return this.tokenBucket.drip(), this.tokenBucket.content;
    }
  }
  // src/infrastructure/external/cub/transport_budget.ts
  var d6 = 12, cY = 20;
  function lZ() {
    let z = new Pz({ bucketSize: d6 * cY, interval: 1000, tokensPerInterval: 1000 });
    return z.content = z.bucketSize, () => z.tryRemoveTokens(cY) ? 0 : Math.max(1, z.getWaitTime(cY));
  }

  // src/infrastructure/external/cub/source_pause.ts
  function uZ(z, Y) {
    let X = lZ(), Z = 0, $ = 0, G = !1, J = 0, N = /* @__PURE__ */ new Set, W = /* @__PURE__ */ new Set;
    function H() {
      for (let K of [...N])
        K();
    }
    function V(K, L) {
      return new Promise((E, U) => {
        let O, A = Number.isFinite(K) ? setTimeout(Q, Math.min(K, 2147483647)) : void 0;
        function _() {
          if (!N.delete(Q))
            return !1;
          return clearTimeout(A), O?.(), !0;
        }
        function Q() {
          if (_())
            E();
        }
        N.add(Q), O = L?.(() => {
          if (_())
            U(new j("cancelled"));
        });
      });
    }
    function B() {
      if (G)
        return 1 / 0;
      let K = Z - Date.now();
      return K > 0 ? K : X();
    }
    return async (K, L) => {
      let E = Symbol();
      W.add(E);
      try {
        for (;; ) {
          let A = W.values().next().value === E ? B() : 1 / 0;
          if (!A)
            break;
          await V(A, L);
        }
      } finally {
        if (W.delete(E), W.size)
          H();
      }
      let U = J, O = Z !== 0;
      if (O)
        G = !0, Y();
      try {
        let A = await K(async () => {
          while (U === J) {
            let _ = X();
            if (!_)
              return;
            await V(_, L);
          }
          throw new j("rate_limited");
        });
        if (O && U === J)
          $ = 0, Z = 0;
        return A;
      } catch (A) {
        if (A instanceof $z) {
          J++;
          let _ = Math.min(60000, 5000 * 2 ** Math.min($++, 4)), Q = A.waitMs ?? Math.floor(_ * (0.8 + Math.random() * 0.2));
          Z = Math.max(Z, Date.now() + Math.max(1000, Q)), z();
        } else if (O && U === J && !(A instanceof j && A.kind === "cancelled"))
          Z = Date.now() + 5000;
        throw A;
      } finally {
        if (O)
          G = !1, H();
      }
    };
  }

  // src/infrastructure/external/cub/automatic_transport.ts
  function cZ(z) {
    let Y = uZ(() => z.rateLimited?.(), () => z.probe?.()), X = 0, Z = 0, $ = !1, G = !1;
    function J() {
      try {
        let H = z.useHost();
        return G = !1, H;
      } catch {
        if (!G)
          z.fallback();
        return G = !0, !0;
      }
    }
    function N(H, V) {
      return z.attempt?.("native"), z.native(H, void 0, V);
    }
    let W = (H, V) => Y(async (B) => {
      if (!z.direct || J() || $ || X > Date.now())
        return N(H);
      let K = X !== 0;
      if (K)
        $ = !0, z.probe?.();
      z.attempt?.("direct");
      let L = Date.now();
      try {
        let E = await z.direct(H, V);
        if (K)
          X = 0, Z = 0;
        return E;
      } catch (E) {
        if (!(E instanceof _z))
          throw E;
        if (!X || K)
          X = Date.now() + Math.min(300000, 30000 * 2 ** Math.min(Z++, 4)), z.fallback();
        await B();
        let U = Oz - Math.max(0, Date.now() - L);
        if (U <= 0)
          throw new j("timeout");
        return N(H, U);
      } finally {
        if (K)
          $ = !1;
      }
    }, V);
    return async (H, V) => {
      try {
        return await W(H, V);
      } catch (B) {
        if (!(B instanceof $z) || !V)
          throw B;
        return W(H, V);
      }
    };
  }

  // src/infrastructure/external/cub/cub_request.ts
  var l6 = 5000;
  function u6(z) {
    try {
      if (z && typeof z === "object" && "status" in z && z.status === 429)
        return NY(429, () => ("getResponseHeader" in z) && typeof z.getResponseHeader === "function" ? z.getResponseHeader("Retry-After") : void 0);
    } catch {}
    return new j("transport");
  }
  function HY(z) {
    return async (Y, X, Z) => {
      let $;
      try {
        $ = z();
      } catch (G) {
        throw new j("transport", G);
      }
      return c6($, Y, Z);
    };
  }
  function c6(z, Y, X = Oz) {
    return new Promise((Z, $) => {
      let G = (N) => {
        clearTimeout(J), $(N);
      }, J = setTimeout(async () => {
        G(new j("timeout"));
        try {
          await z.clear?.();
        } catch {}
      }, X);
      try {
        z.timeout?.(Math.min(l6, X)), z.native(Y, (N) => {
          clearTimeout(J), Z(N);
        }, (N) => G(u6(N)), null, { dataType: "json" });
      } catch (N) {
        G(new j("transport", N));
      }
    });
  }

  // src/infrastructure/external/cub/fetch_transport.ts
  function nZ(z) {
    if (z instanceof Error && z.name === "AbortError")
      throw new j("cancelled");
  }
  function oZ(z) {
    try {
      z.abort();
    } catch {}
  }
  async function n6(z, Y, X) {
    let Z;
    try {
      Z = await z.fetch(Y, { signal: X.signal, credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer" });
    } catch ($) {
      throw nZ($), new _z;
    }
    if (!Z.ok) {
      let $ = NY(Z.status, () => Z.headers.get("Retry-After"));
      throw oZ(X), $;
    }
    try {
      return await Z.json();
    } catch ($) {
      throw nZ($), new j("malformed");
    }
  }
  function o6(z, Y, X) {
    return new Promise((Z, $) => {
      let G;
      try {
        G = new z.AbortController;
      } catch {
        $(new _z);
        return;
      }
      let J = !1, N;
      function W() {
        if (J)
          return !1;
        return J = !0, clearTimeout(V), N?.(), !0;
      }
      function H(B) {
        if (!W())
          return;
        $(new j(B)), oZ(G);
      }
      let V = setTimeout(() => H("timeout"), Oz);
      if (N = X?.(() => H("cancelled")), J)
        return;
      n6(z, Y, G).then((B) => {
        if (W())
          Z(B);
      }, (B) => {
        if (W())
          $(B);
      });
    });
  }
  function sZ(z) {
    try {
      if (typeof z.fetch !== "function" || typeof z.AbortController !== "function" || typeof z.AbortController.prototype.abort !== "function" || !("signal" in z.Request.prototype))
        return;
      return (Y, X) => o6(z, Y, X);
    } catch {
      return;
    }
  }

  // src/infrastructure/external/cub/cub_detail_url.ts
  function iZ(z) {
    return typeof z === "string" && /^[a-z]{2}(?:[-_][a-z]{2})?$/i.test(z) ? z : "en";
  }
  function aZ(z) {
    return /^[a-z0-9]+(?:[.-][a-z0-9]+)+$/i.test(z);
  }
  function rZ(z, Y, X, Z) {
    let $ = [Z.split(/[-_]/)[0], "en", "null"].filter((G, J, N) => N.indexOf(G) === J);
    return "https://tmdb." + z + "/3/" + X.type + "/" + X.id + "?api_key=" + encodeURIComponent(Y) + "&append_to_response=content_ratings,release_dates,external_ids,keywords,alternative_titles,images&include_image_language=" + $.join(",") + "&language=" + Z;
  }

  // src/infrastructure/external/cub/cub_title_payload.ts
  var nY = Object.freeze({ imdb: "imdb_rating", kp: "kp_rating" }), tZ = Object.freeze(Object.keys(nY));
  function eZ(z, Y) {
    if (!z || typeof z !== "object" || !("id" in z))
      return "malformed";
    if (bY(Y.type, z.id)?.id !== Y.id)
      return "mismatch";
    let X = { ...z };
    return x((Z) => (Z in nY) ? r(X[nY[Z]]) : null);
  }

  // src/infrastructure/external/cub/ratings_source.ts
  function z0(z, Y = HY(() => z.createRequest())) {
    return {
      provides: tZ,
      async fetch(X, Z) {
        let $, G, J;
        try {
          $ = z.domain(), G = z.apiKey(), J = z.language();
        } catch (H) {
          throw new j("not_configured", H);
        }
        if (!aZ($) || !G)
          throw new j("not_configured");
        let N;
        try {
          N = rZ($, G, X, iZ(J));
        } catch (H) {
          if (H instanceof URIError)
            throw new j("not_configured", H);
          throw H;
        }
        let W = eZ(await Y(N, Z), X);
        if (typeof W === "string")
          throw new j(W);
        return W;
      }
    };
  }

  // src/application/ports/repositories/title_repository.ts
  class n extends Xz {
    port = "ratings_storage";
    name = "RatingsStorageError";
  }

  // src/infrastructure/repositories/indexeddb/schema/ratings_v1.ts
  var Z0 = "lampa-poster-ratings", VY = "ratings", sY = "expires";
  function s6(z) {
    z.createObjectStore(VY).createIndex(sY, "expires");
  }
  var iY = Object.freeze([s6]), $0 = iY.length;
  function aY(z) {
    return z.type + ":" + z.id;
  }
  var oY = Object.freeze({ imdb: "imdb", kp: "kp" }), G0 = Object.freeze(["imdb", "kp"]);
  function Y0(z) {
    return { [oY.imdb]: z.imdb, [oY.kp]: z.kp };
  }
  function X0(z) {
    let Y = { ...z };
    return x((X) => r(Y[oY[X]]));
  }
  function i6(z) {
    if (!Array.isArray(z))
      return G0;
    return y.filter((Y) => z.includes(Y));
  }
  function J0(z) {
    let Y = { ...Y0(z.ratings), expires: z.freshness.expiresAt };
    if (z.retry)
      Y.retryAfter = z.retry.notBefore;
    if (z.partialCard)
      Y.partialCard = !0;
    if (z.lastCard)
      Y.lastCard = Y0(z.lastCard);
    if (z.coverage.join() !== G0.join())
      Y.sources = [...z.coverage];
    return Y;
  }
  function N0(z, Y) {
    let X = z && typeof z === "object" && "expires" in z && typeof z.expires === "number" ? bz(z.expires) : null;
    if (!z || typeof z !== "object" || !X)
      return null;
    let Z = "lastCard" in z && z.lastCard;
    return {
      key: Y,
      ratings: X0(z),
      freshness: X,
      retry: "retryAfter" in z && typeof z.retryAfter === "number" ? YY(z.retryAfter) : null,
      partialCard: "partialCard" in z && z.partialCard === !0,
      lastCard: Z && typeof Z === "object" && "imdb" in Z && "kp" in Z ? X0(Z) : null,
      coverage: i6("sources" in z ? z.sources : void 0)
    };
  }

  // src/infrastructure/repositories/indexeddb/indexeddb_connection.ts
  var W0 = 500;
  function H0(z) {
    let Y;
    function X() {
      if (!z)
        return Promise.reject(new n("unavailable"));
      if (Y)
        return Y;
      let $;
      try {
        $ = z.open(Z0, $0);
      } catch (G) {
        return Promise.reject(new n("unavailable", G));
      }
      return Y = new Promise((G, J) => {
        let N = () => J(new n("timeout")), W = setTimeout(N, W0);
        $.onupgradeneeded = (H) => {
          for (let V of iY.slice(H.oldVersion))
            V($.result);
        }, $.onerror = () => {
          clearTimeout(W), Y = void 0, J(new n("unavailable", $.error));
        }, $.onblocked = N, $.onsuccess = () => {
          clearTimeout(W);
          let H = $.result, V = Promise.resolve(H);
          Y = V;
          let B = () => {
            if (Y === V)
              Y = void 0;
          };
          H.onclose = B, H.onversionchange = () => {
            H.close(), B();
          }, G(H);
        };
      }), Y;
    }
    async function Z($, G) {
      let J = await X();
      return new Promise((N, W) => {
        let H, V;
        try {
          H = J.transaction(VY, $), V = G(H.objectStore(VY));
        } catch (K) {
          return W(new n("unavailable", K));
        }
        let B = setTimeout(() => {
          try {
            H.abort();
          } catch {
            return;
          }
          W(new n("timeout"));
        }, W0);
        H.oncomplete = () => {
          clearTimeout(B), N(V.result);
        }, H.onabort = () => {
          clearTimeout(B), W(new n("aborted", H.error));
        };
      });
    }
    return { transact: Z };
  }

  // src/infrastructure/repositories/indexeddb/stored_titles_limit.ts
  var a6 = 1e4;
  function V0(z, Y, X = a6) {
    let Z = z.count();
    Z.onsuccess = () => {
      let $ = Z.result - X;
      if ($ <= 0)
        return;
      let G = z.index(sY).getAllKeys(void 0, $ + 1);
      G.onsuccess = () => {
        let J = G.result.filter((H) => H !== Y).slice(0, $);
        for (let H of J)
          z.delete(H);
        let N = $ - J.length;
        if (N <= 0)
          return;
        let W = z.getAllKeys(void 0, N + 1);
        W.onsuccess = () => {
          for (let H of W.result.filter((V) => V !== Y).slice(0, N))
            z.delete(H);
        };
      };
    };
  }

  // src/infrastructure/repositories/indexeddb/indexeddb_title_repository.ts
  function B0(z) {
    let { transact: Y } = H0(z);
    return {
      async find(X) {
        let Z;
        try {
          Z = await Y("readonly", (G) => G.get(aY(X)));
        } catch {
          return { status: "unavailable" };
        }
        let $ = N0(Z, X);
        return $ ? { status: "found", title: t.restore($) } : { status: "absent" };
      },
      async save(X) {
        let Z = aY(X.key), $ = J0(X.snapshot());
        await Y("readwrite", (G) => {
          let J = G.put($, Z);
          return V0(G, Z), J;
        });
      },
      async clear() {
        await Y("readwrite", (X) => X.clear());
      }
    };
  }

  // src/infrastructure/system/browser_scheduler.ts
  var U0 = Object.freeze({
    after(z, Y) {
      let X = setTimeout(Y, z);
      return () => clearTimeout(X);
    }
  });

  // src/infrastructure/system/console_diagnostics.ts
  var A0 = Object.freeze({
    report(z) {
      console.debug("[poster-ratings] " + z.code + (z.detail ? ": " + z.detail : ""));
    }
  });

  // src/infrastructure/system/system_clock.ts
  var Q0 = Object.freeze({ now: () => Date.now() });

  // src/presentation/lampa/markup/lampa_markup.ts
  var D = Object.freeze({
    poster: ".card",
    catalogRow: ".items-line",
    catalogGrid: ".mapping--grid",
    verticalScroll: ".scroll:not(.scroll--horizontal)",
    activityBody: ".activity__body",
    feedItem: ".feed-item",
    feedHeader: ".feed-item__head",
    feedLabel: ".feed-item__label",
    feedInfo: ".feed-item__info",
    feedPoster: ".feed-item__poster-img",
    feedMini: ".feed-item__minicard",
    detailHeader: ".full-start-new",
    posterRatings: ".card__view",
    posterIcons: ".card__icons",
    posterType: ".card__type",
    widePoster: ".card--wide",
    watched: ".card-watched",
    posterNativeVote: ".card__vote",
    detailScoreClass: "full-start__rate",
    detailRatings: ".full-start-new__rate-line",
    cardifyControls: ".cardify .full-start-new__right",
    cardifyActions: ".cardify__left",
    cardifyRatings: ".cardify__right",
    reactions: ".full-start-new__reactions",
    fire: ".reaction--fire",
    reactionIcon: ".reaction__icon",
    reactionCount: ".reaction__count",
    detailLabels: ".full-start__pg, .full-start__status",
    detailNativeScores: Object.freeze(["rate--tmdb"]),
    collection: ".card--collection",
    activity: ".activity",
    activeActivity: "activity--active"
  });

  // src/presentation/lampa/sources/displayed_sources.ts
  var p = Object.freeze({
    imdb: Object.freeze({ label: "IMDb", setting: "Show IMDb", cardField: "imdb_rating", nativeScore: "rate--imdb" }),
    kp: Object.freeze({ label: "KP", setting: "Show Kinopoisk", cardField: "kp_rating", nativeScore: "rate--kp" })
  }), o = Object.freeze(Object.keys(p));
  function Fz(z) {
    return Object.fromEntries(o.map((Y) => [Y, z(Y)]));
  }

  // src/presentation/lampa/host/read_card.ts
  function Jz(z) {
    return typeof z === "number" || typeof z === "string" ? z : null;
  }
  function r6(z) {
    if (!z.media_type && "profile_path" in z || z.profile_path || z.known_for_department || z.episode_number != null || z.season_number != null || z.media_type && z.media_type !== "movie" && z.media_type !== "tv")
      return !1;
    if (z.source != null && Jz(z.source) === null)
      return !1;
    return z.tmdb_id == null || Jz(z.tmdb_id) !== null || Jz(z.id) === null;
  }
  function u(z) {
    if (!z || typeof z !== "object")
      return null;
    let Y = z;
    if (!r6(Y))
      return null;
    return {
      type: Y.media_type === "tv" || !Y.media_type && (Y.original_name || Y.first_air_date || Y.name) ? "tv" : "movie",
      tmdbId: Jz(Y.tmdb_id),
      catalogId: Jz(Y.id),
      catalog: Y.source ? String(Y.source) : null,
      voteAverage: Jz(Y.vote_average),
      ...Fz((Z) => Jz(Y[p[Z].cardField]))
    };
  }

  // src/presentation/lampa/host/catalog_rows.ts
  function t6(z) {
    let Y = "data" in z && z.data;
    if (!Y || typeof Y !== "object" || !("results" in Y) || !Array.isArray(Y.results))
      return null;
    return Y.results.map(u).filter((Z) => Z?.catalogId != null || Z?.tmdbId != null);
  }
  function E0(z, Y) {
    let X = null, Z = null;
    function $() {
      X = null, Z = null, Y();
    }
    return z.Listener.follow("line", (G) => {
      if (!G || typeof G !== "object" || !("type" in G) || !("line" in G))
        return;
      let J = G.line;
      if (!J || typeof J !== "object" || !("html" in J) || !(J.html instanceof HTMLElement))
        return;
      let N = J.html;
      if (G.type === "destroy" && N === X)
        return $();
      if (G.type !== "toggle" || !N.matches(D.catalogRow) || !N.closest(D.activity + "." + D.activeActivity))
        return;
      X = N, Z = t6(G), Y();
    }), () => {
      if (!X?.isConnected)
        return X = null, Z = null, null;
      if (!X.closest(D.activity + "." + D.activeActivity))
        return null;
      return Z ? { owner: X, cards: Z } : null;
    };
  }

  // src/presentation/lampa/host/feed_index.ts
  function gz(z) {
    return !!z && typeof z === "object";
  }
  function rY(z) {
    return typeof z === "string" || typeof z === "number";
  }
  function BY(z) {
    return typeof z === "string" ? z.split(/[?#]/)[0]?.split("/").pop() : void 0;
  }
  function tY(z, Y) {
    return z.type === Y.type && z.catalog === Y.catalog && String(z.catalogId) === String(Y.catalogId) && (z.tmdbId === Y.tmdbId || z.tmdbId != null && Y.tmdbId != null && String(z.tmdbId) === String(Y.tmdbId));
  }
  function e6(z, Y) {
    if (z === void 0)
      return Y;
    if (!z || !tY(z, Y))
      return null;
    return {
      ...z,
      ...Fz((X) => z[X] ?? Y[X]),
      voteAverage: z.voteAverage ?? Y.voteAverage ?? null
    };
  }
  function z8(z) {
    let Y = [], X = /* @__PURE__ */ new Map;
    for (let Z of z) {
      if (!gz(Z) || !gz(Z.data))
        continue;
      let $ = Z.data, G = BY($.poster_path), J = Z.card_type;
      if (J !== "movie" && J !== "tv")
        continue;
      if (!rY(Z.card_id) || $.tmdb_id != null && !rY($.tmdb_id))
        continue;
      if ($.id != null && (!rY($.id) || String($.id) !== String(Z.card_id)))
        continue;
      let N = u({ ...$, id: Z.card_id, media_type: J });
      if (!N || N.catalogId === null)
        continue;
      if (Y.push(N), !G || G === "img_broken.svg")
        continue;
      X.set(G, e6(X.get(G), N));
    }
    return { index: X, cards: Y };
  }
  function D0(z) {
    if (!gz(z) || !gz(z.params) || typeof z.params.url !== "string")
      return null;
    if (!/\/api\/feed\/all(?:[?#]|$)/.test(z.params.url) || !gz(z.data) || !Array.isArray(z.data.result))
      return null;
    let Y = z.data.result, X;
    function Z() {
      if (!X)
        X = z8(Y ?? []), Y = void 0;
      return X;
    }
    return {
      find($) {
        let G = BY($);
        return G ? Z().index.get(G) ?? null : null;
      },
      all: () => Z().cards
    };
  }

  // src/presentation/lampa/host/feed_snapshots.ts
  function K0(z) {
    let Y = BY(z.querySelector(D.feedPoster)?.getAttribute("src"));
    return Y && Y !== "img_broken.svg" ? Y : null;
  }
  function L0(z, Y, X) {
    let Z = /* @__PURE__ */ new WeakMap, $ = /* @__PURE__ */ new WeakMap, G = () => Y.querySelector("." + D.activeActivity + " " + D.activityBody);
    return z.Listener.follow("request_secuses", (J) => {
      let N = D0(J);
      if (!N)
        return;
      let W = G();
      if (!W)
        return;
      let H = W.querySelectorAll(D.feedItem);
      if (H.length && Z.has(W)) {
        let V = /* @__PURE__ */ new WeakMap;
        H.forEach((B) => V.set(B, {
          image: K0(B),
          text: B.querySelector(D.feedInfo)?.textContent ?? null
        })), $.set(W, { lookup: N, previous: V });
        return;
      }
      if ($.delete(W), Z.set(W, N), H.length)
        X();
    }), Y.addEventListener("update", ({ target: J }) => {
      if (!(J instanceof HTMLElement) || !J.matches(D.feedItem))
        return;
      let N = J.closest(D.activityBody);
      if (N)
        $.get(N)?.previous.delete(J);
    }, !0), {
      find(J, N) {
        let W = J.closest(D.activityBody), H = K0(J);
        if (!W)
          return null;
        let V = $.get(W), B = V?.previous.get(J);
        if (V && (!B || H && (B.image !== H || B.text !== (N?.textContent ?? null))))
          Z.set(W, V.lookup), $.delete(W), queueMicrotask(X);
        return Z.get(W)?.find(H) ?? null;
      },
      current() {
        let J = G();
        if (!J?.querySelector(D.feedItem))
          return null;
        let N = Z.get(J)?.all();
        return N ? { owner: J, cards: N } : null;
      }
    };
  }

  // src/presentation/lampa/host/feed_cards.ts
  function Y8(z) {
    let Y = (z?.textContent ?? "").split(" / "), X = [], Z = null, $ = null;
    for (let G of Y) {
      let J = /^(IMDB|KP) (\d+(?:[.,]\d+)?)$/i.exec(G);
      if (!J)
        X.push(G);
      else if (J[1]?.toUpperCase() === "IMDB")
        Z = J[2] ?? null;
      else
        $ = J[2] ?? null;
    }
    return { text: X.join(" / "), imdb: Z, kp: $ };
  }
  function O0(z, Y, X) {
    let Z = L0(z, Y, X), $ = /* @__PURE__ */ new WeakMap;
    function G(J) {
      let N = J.querySelector(D.feedInfo), W = Z.find(J, N), { imdb: H, kp: V, text: B } = Y8(N);
      if (N) {
        let L = $.get(N);
        if (L && L.text === N.textContent && (!W || !tY(L.card, W)))
          return { input: W, metadata: B, info: N };
        if (W)
          $.set(N, { text: N.textContent, card: W });
      }
      return { input: W ? { ...W, inline: { imdb: H, kp: V } } : H || V ? u({ imdb_rating: H, kp_rating: V }) : null, metadata: B, info: N };
    }
    return { read: G, current: Z.current };
  }

  // src/presentation/lampa/host/host_event.ts
  function eY(z) {
    return typeof z === "object" && z !== null && "type" in z && typeof z.type === "string";
  }
  function X8(z) {
    if (!eY(z) || z.type !== "complite")
      return null;
    let { data: Y, body: X } = z;
    if (!Y || typeof Y !== "object" || !("movie" in Y) || !Y.movie || typeof Y.movie !== "object")
      return null;
    let Z = X;
    if (!(Z instanceof HTMLElement) && Z && typeof Z === "object" && "0" in Z)
      Z = Z[0];
    if (!(Z instanceof HTMLElement))
      return null;
    return { element: Z, movie: Y.movie };
  }
  function _0(z) {
    return eY(z) && z.type === "ready";
  }
  function P0(z, Y) {
    z.Listener.follow("full", (X) => {
      let Z = X8(X);
      if (Z)
        Y(Z.element, Z.movie);
    });
  }
  function F0(z, Y) {
    z.Listener.follow("activity", (X) => {
      if (eY(X) && (X.type === "start" || X.type === "archive"))
        requestAnimationFrame(Y);
    });
  }

  // src/presentation/lampa/host/lampa_views.ts
  function zX(z) {
    return z.matches(D.feedItem);
  }
  function I0(z, Y) {
    let X = z.closest(D.activity);
    if (!z.isConnected || X && !X.classList.contains(D.activeActivity))
      return null;
    if (zX(z))
      return z.querySelector(D.feedHeader);
    return z.querySelector(Y ? D.detailRatings : D.posterRatings);
  }
  function R0(z) {
    return z.matches(D.collection) ? null : u(z.card_data);
  }
  function j0(z) {
    return z.matches(D.detailHeader) ? z : z.querySelector(D.detailHeader);
  }

  // src/presentation/lampa/host/catalog_window.ts
  function M0(z, Y) {
    let X = /* @__PURE__ */ new WeakMap, Z = /* @__PURE__ */ new WeakMap, $ = /* @__PURE__ */ new WeakSet;
    function G(N) {
      let W = N ?? z, H = X.get(W);
      if (!H) {
        let V = z.defaultView?.innerHeight ?? 720, B = Math.ceil(V * 0.75);
        H = new IntersectionObserver((K, L) => {
          for (let E of K) {
            let U = E.target;
            if (Z.get(U) !== L)
              continue;
            if (E.isIntersecting && U.isConnected)
              $.add(U);
            else
              $.delete(U);
            Y(U);
          }
        }, { root: N, rootMargin: B + "px 100% " + 2 * B + "px 100%" }), X.set(W, H);
      }
      return H;
    }
    function J(N) {
      Z.get(N)?.unobserve(N), Z.delete(N), $.delete(N);
    }
    return {
      add(N) {
        let W = N.closest(D.catalogRow + ", " + D.catalogGrid);
        if (!W || !N.matches(D.poster))
          return J(N), !1;
        let H = G(W.closest(D.verticalScroll));
        if (Z.get(N) !== H)
          J(N), Z.set(N, H), H.observe(N);
        return !0;
      },
      has: (N) => $.has(N),
      redraw(N) {
        let W = [D.catalogRow, D.catalogGrid].map((H) => H + " " + D.poster).join(",");
        z.querySelectorAll(W).forEach(N);
      },
      remove: J
    };
  }

  // src/presentation/lampa/host/observe_cards.ts
  var UY = D.poster + ", " + D.feedItem, AY = UY + ", " + D.detailHeader, Z8 = [AY, D.posterRatings, D.posterNativeVote, D.feedHeader, D.feedLabel, D.feedInfo, D.feedPoster, D.detailRatings, D.detailLabels].join(", "), $8 = [D.posterRatings, D.detailRatings, D.feedItem + " *"].join(", "), G8 = D.posterNativeVote + ", " + D.feedInfo;
  function T0(z, Y, X, Z, $, G = () => {}, J = () => {}) {
    let N = /* @__PURE__ */ new Set, W = /* @__PURE__ */ new WeakSet, H = M0(z, V);
    function V(Q) {
      if (Q.isConnected && (W.has(Q) || H.has(Q) || Q.matches(D.feedItem))) {
        if (N.has(Q))
          return;
        N.add(Q), Y(Q);
      } else
        N.delete(Q), X(Q);
    }
    let B = new IntersectionObserver((Q) => {
      for (let P of Q) {
        let F = P.target, R = P.isIntersecting && F.isConnected && !W.has(F) && N.has(F);
        if (P.isIntersecting && F.isConnected)
          W.add(F);
        else
          W.delete(F);
        if (V(F), R)
          Y(F);
      }
    });
    function K(Q, P, F) {
      if (!(Q instanceof HTMLElement))
        return;
      if (Q.matches(P))
        F(Q);
      Q.querySelectorAll(P).forEach(F);
    }
    let L = !1;
    function E() {
      if (L)
        return;
      L = !0, queueMicrotask(() => {
        L = !1, G();
      });
    }
    function U(Q) {
      if (!Q.isConnected)
        return;
      if (B.observe(Q), Q.matches(D.feedItem)) {
        if (!N.has(Q))
          V(Q), E();
      } else if (H.add(Q))
        J(Q);
    }
    function O(Q) {
      if (Q.matches(UY) || Z(Q)) {
        U(Q);
        return;
      }
      let P = Q.closest(AY);
      if (P && N.has(P))
        Y(P);
    }
    function A(Q) {
      if (Q.isConnected)
        return;
      B.unobserve(Q), W.delete(Q), H.remove(Q), E(), N.delete(Q), X(Q);
    }
    new MutationObserver((Q) => {
      let P = /* @__PURE__ */ new Set;
      for (let F of Q) {
        F.addedNodes.forEach((S) => K(S, Z8, O)), F.removedNodes.forEach((S) => K(S, AY, A));
        let R = F.target;
        if (!(R instanceof HTMLElement))
          continue;
        let f = F.type === "attributes" ? R.matches(D.feedPoster) : Array.from(F.removedNodes).some((S) => S instanceof HTMLElement && (S.matches(D.feedPoster) || S.querySelector(D.feedPoster))), q = F.removedNodes.length && R.matches($8) && Array.from(F.removedNodes).some((S) => S instanceof HTMLElement && S.matches($));
        if (f || q || R.matches(G8)) {
          let S = R.closest(AY);
          if (S && N.has(S))
            P.add(S);
        }
      }
      P.forEach(Y);
    }).observe(z.body, { childList: !0, subtree: !0, attributeFilter: ["src"] }), z.querySelectorAll(UY).forEach(U);
    for (let Q of ["visible", "update"])
      z.addEventListener(Q, ({ target: P }) => {
        if (P instanceof HTMLElement && P.matches(UY)) {
          if (U(P), N.has(P))
            queueMicrotask(() => Y(P));
        }
      }, !0);
    return {
      visible: N,
      observe: U,
      inViewport: (Q) => W.has(Q),
      redrawPreviews: () => H.redraw(J)
    };
  }

  // src/presentation/lampa/settings/settings_translations.ts
  var J8 = Object.freeze({
    Ratings: Object.freeze({
      ru: "Рейтинги",
      uk: "Рейтинги",
      be: "Рэйтынгі",
      zh: "评分",
      pt: "Avaliações",
      bg: "Оценки",
      he: "דירוגים",
      cs: "Hodnocení",
      ro: "Note",
      fr: "Notes",
      pl: "Oceny",
      lt: "Įvertinimai",
      es: "Puntuaciones"
    }),
    "Show IMDb": Object.freeze({
      ru: "Показывать IMDb",
      uk: "Показувати IMDb",
      be: "Паказваць IMDb",
      zh: "显示 IMDb",
      pt: "Mostrar IMDb",
      bg: "Показвай IMDb",
      he: "הצגת IMDb",
      cs: "Zobrazit IMDb",
      ro: "Afișează IMDb",
      fr: "Afficher IMDb",
      pl: "Pokaż IMDb",
      lt: "Rodyti IMDb",
      es: "Mostrar IMDb"
    }),
    "Show Kinopoisk": Object.freeze({
      ru: "Показывать Кинопоиск",
      uk: "Показувати Кінопошук",
      be: "Паказваць Кінапошук",
      zh: "显示 Kinopoisk",
      pt: "Mostrar Kinopoisk",
      bg: "Показвай Кинопоиск",
      he: "הצגת Kinopoisk",
      cs: "Zobrazit Kinopoisk",
      ro: "Afișează Kinopoisk",
      fr: "Afficher Kinopoisk",
      pl: "Pokaż Kinopoisk",
      lt: "Rodyti Kinopoisk",
      es: "Mostrar Kinopoisk"
    }),
    "Update ratings via CUB": Object.freeze({
      ru: "Обновлять рейтинги через CUB",
      uk: "Оновлювати рейтинги через CUB",
      be: "Абнаўляць рэйтынгі праз CUB",
      zh: "通过 CUB 更新评分",
      pt: "Atualizar avaliações pelo CUB",
      bg: "Обновяване на оценките чрез CUB",
      he: "עדכון דירוגים דרך CUB",
      cs: "Aktualizovat hodnocení přes CUB",
      ro: "Actualizează notele prin CUB",
      fr: "Actualiser les notes via CUB",
      pl: "Aktualizuj oceny przez CUB",
      lt: "Atnaujinti įvertinimus per CUB",
      es: "Actualizar puntuaciones con CUB"
    }),
    "Clear cached ratings": Object.freeze({
      ru: "Очистить кеш рейтингов",
      uk: "Очистити кеш рейтингів",
      be: "Ачысціць кэш рэйтынгаў",
      zh: "清除评分缓存",
      pt: "Limpar o cache de avaliações",
      bg: "Изчистване на кеша с оценки",
      he: "ניקוי מטמון הדירוגים",
      cs: "Vymazat mezipaměť hodnocení",
      ro: "Golește memoria cache a notelor",
      fr: "Vider le cache des notes",
      pl: "Wyczyść pamięć podręczną ocen",
      lt: "Išvalyti įvertinimų podėlį",
      es: "Borrar la caché de puntuaciones"
    }),
    "Could not clear cached ratings.": Object.freeze({
      ru: "Не удалось очистить кеш рейтингов.",
      uk: "Не вдалося очистити кеш рейтингів.",
      be: "Не ўдалося ачысціць кэш рэйтынгаў.",
      zh: "无法清除评分缓存。",
      pt: "Não foi possível limpar o cache de avaliações.",
      bg: "Кешът с оценки не можа да бъде изчистен.",
      he: "לא ניתן לנקות את מטמון הדירוגים.",
      cs: "Mezipaměť hodnocení se nepodařilo vymazat.",
      ro: "Nu s-a putut goli memoria cache a notelor.",
      fr: "Impossible de vider le cache des notes.",
      pl: "Nie udało się wyczyścić pamięci podręcznej ocen.",
      lt: "Nepavyko išvalyti įvertinimų podėlio.",
      es: "No se pudo borrar la caché de puntuaciones."
    })
  });
  function x0(z, Y) {
    if (typeof Y !== "string")
      return z;
    let X = Y.trim().toLowerCase().split(/[-_]/)[0], Z = J8[z];
    return X && Object.prototype.hasOwnProperty.call(Z, X) ? Z[X] : z;
  }

  // src/presentation/lampa/settings/settings_screen.ts
  var Iz = "poster_ratings";
  function S0(z, Y, X) {
    let Z = (J) => x0(J, z.Storage.field("language"));
    z.SettingsApi.addComponent({
      component: Iz,
      get name() {
        return Z("Ratings");
      },
      icon: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/></svg>'
    });
    let $ = [
      ...o.map((J) => [J, p[J].setting]),
      ["enrich", "Update ratings via CUB"]
    ];
    for (let [J, N] of $)
      z.SettingsApi.addParam({
        component: Iz,
        param: { name: Iz + "_" + J, type: "trigger", default: !0 },
        field: { get name() {
          return Z(N);
        } },
        onChange: () => setTimeout(Y, 0)
      });
    z.SettingsApi.addParam({
      component: Iz,
      param: { name: Iz + "_clear", type: "button" },
      field: { get name() {
        return Z("Clear cached ratings");
      } },
      onChange: () => {
        X().catch(() => {
          let J = Z("Could not clear cached ratings.");
          if (z.Noty)
            z.Noty.show(J);
          else
            console.warn(J);
        });
      }
    });
    let G = (J) => {
      let N = z.Storage.field(Iz + "_" + J);
      return N !== !1 && N !== "false";
    };
    return () => ({ ...Fz((J) => G(J)), enrich: G("enrich") });
  }

  // src/presentation/lampa/views/plugin_markers.ts
  var I = Object.freeze({
    posterBadge: "lampa-poster-ratings",
    compactBadge: "lpr-compact",
    posterHasRatings: "has-poster-ratings",
    posterHasCount: "lpr-has-count",
    detailScore: "lpr-detail-score",
    detailActive: "lpr-detail-active",
    feedRow: "lpr-feed-row",
    feedMetadata: "lpr-feed-metadata",
    feedScore: "lpr-feed-score"
  }), C0 = [I.posterBadge, I.detailScore, I.feedRow, I.feedScore, I.feedMetadata].map((z) => "." + z).join(", ");

  // src/presentation/lampa/views/styles.ts
  var ZX = "." + I.posterHasRatings, N8 = ZX + " > " + D.posterIcons, W8 = D.widePoster + " " + ZX + " > " + D.watched, QY = N8 + ", " + W8, q0 = D.poster + " " + D.posterRatings, EY = q0 + " > " + D.posterType, H8 = `
  ${ZX}:not(.${I.posterHasCount}) > ${D.posterNativeVote} { display:none!important }
  .${I.posterBadge} {
    display:inline-block;padding:.2em .5em;background:rgba(0,0,0,.5);color:white;border-radius:1em;
    font-weight:700;line-height:1;pointer-events:none;box-sizing:border-box;white-space:normal;text-align:center;
    position:absolute;z-index:2;top:.35em;left:50%;transform:translateX(-50%);width:max-content;
    max-width:calc(100% - .7em);font-size:.82em
  }
  .${I.posterBadge} > span { white-space:nowrap }
  .${I.posterBadge}.${I.compactBadge} { letter-spacing:-.06em }
  ${q0} { container:lpr-poster / inline-size }
  ${QY}, ${EY} { --lpr-row:3.48 }
  ${QY} { top:calc(var(--lpr-row) * 1em)!important }
  ${EY} { top:calc(var(--lpr-row) * 1.25em)!important }
  @container lpr-poster (min-width:9em) {
    ${QY}, ${EY} { --lpr-row:2.66 }
  }
  @container lpr-poster (min-width:12.5em) {
    ${QY}, ${EY} { --lpr-row:1.84 }
  }
`, V8 = Object.freeze([...D.detailNativeScores, ...o.map((z) => p[z].nativeScore)]), jz = "." + I.detailActive, Rz = "." + I.detailScore, XX = D.cardifyControls + ":has(> " + D.cardifyRatings + " > " + jz + ")", DY = XX + " > " + D.cardifyRatings, YX = DY + " " + D.reactions + ":not(.focus) " + D.fire, B8 = `
  ${V8.map((z) => jz + " > ." + z).join(",")} { display:none!important }
  ${Rz} > div:last-child { display:block }
  ${Rz} > div:first-child { width:auto;min-width:1.8em;white-space:nowrap }
  ${jz} > ${Rz} { margin-right:0!important }
  ${jz} > ${Rz} + ${Rz} { margin-left:.45em!important }
  ${jz} > ${Rz} + :is(${D.detailLabels}) { margin-left:1em!important }
`, U8 = `
  ${XX} { flex-wrap:wrap;row-gap:.5em }
  ${XX} > ${D.cardifyActions} { flex:1 0 min-content;max-width:100% }
  ${DY} { margin-left:auto;max-width:100%;min-height:3.6em;flex-wrap:wrap;justify-content:flex-end;gap:.5em .62em }
  ${DY} > ${D.reactions} { margin:0 }
  ${YX} { padding:0;background:none }
  ${YX} ${D.reactionIcon} { box-sizing:content-box;padding:.5em;border-radius:50%;background:rgba(0,0,0,.3) }
  ${YX} ${D.reactionCount} { position:static;padding:0 0 0 .4em;white-space:nowrap }
  ${DY} > ${jz} { margin-left:0;flex-wrap:wrap;justify-content:flex-end;row-gap:.5em }
`, A8 = `
  .${I.feedMetadata} + ${D.feedInfo} { display:none!important }
  .${I.feedMetadata} { font-size:1.3em;opacity:.5;margin-top:.7em }
  ${D.feedMini} .${I.feedMetadata} { font-size:1.1em }
  ${D.feedHeader}:has(> .${I.feedRow}) { container:lpr-feed / inline-size }
  .${I.feedRow} { --lpr-feed-gap:.65em;display:flex;align-items:center;gap:var(--lpr-feed-gap);margin-right:var(--lpr-feed-gap) }
  .${I.feedRow} > .${I.feedScore} { margin:0;font-size:1.1em;line-height:1;white-space:nowrap;flex-shrink:0 }
  .${I.feedRow} > .${I.feedScore} > div:first-child {
    width:auto;height:auto;min-width:1.8em;padding:.3em .32em;border-radius:inherit
  }
  .${I.feedRow} > .${I.feedScore} > div:last-child { display:block;font-size:inherit }
  @container lpr-feed (max-width:56em) {
    .${I.feedRow} > .${I.feedScore} > div:first-child { min-width:1.55em;padding-inline:.15em }
    .${I.feedRow} > .${I.feedScore} > div:last-child { padding-inline:.25em }
  }
`, Q8 = `
  .settings-param[data-name^="poster_ratings_"] > .settings-param__name {
    text-wrap:balance;line-height:1.4;margin-top:-.2em;margin-bottom:.2em
  }
  .settings-param--button[data-name^="poster_ratings_"] > .settings-param__name { margin-bottom:-.2em }
`;
  function w0(z) {
    let Y = z.createElement("style");
    Y.textContent = H8 + B8 + U8 + A8 + Q8, z.head.appendChild(Y);
  }

  // src/presentation/lampa/controllers/list_preload.ts
  function f0(z, Y, X) {
    let Z = /* @__PURE__ */ new WeakMap, $ = null, G;
    function J() {
      G?.(), G = void 0, $ = null;
    }
    function N() {
      let W = Y();
      if ($ === (W?.cards ?? null))
        return;
      if (J(), W) {
        $ = W.cards;
        let H = X();
        if (G = z.preload($, H, Z.get(W.owner)), H.imdb || H.kp)
          Z.set(W.owner, $);
      }
    }
    return { sync: N, stop: J };
  }

  // src/presentation/lampa/controllers/rating_bindings.ts
  function k0(z, Y) {
    let X = /* @__PURE__ */ new WeakMap;
    function Z(J) {
      X.get(J)?.tracking?.dispose(), X.delete(J);
    }
    function $(J) {
      if (X.has(J))
        return;
      let N = z(J);
      if (!N)
        return;
      let W = Y(N.input);
      N.show(W.preview(), W.tmdb);
    }
    function G(J) {
      let N = z(J);
      if (!N)
        return Z(J);
      let W = X.get(J), H = Y(N.input, W?.observation);
      if (W?.tracking && W.signature === H.signature && W.target.element === N.element && H.keeps(W.tracking)) {
        W.target = N, W.tracking.redraw();
        return;
      }
      Z(J);
      let V = { signature: H.signature, observation: H.observation, target: N, tracking: null };
      X.set(J, V), V.tracking = H.start({
        priority: () => V.target.priority?.() ?? "visible",
        show: (B) => V.target.show(B, H.tmdb),
        isCurrent: () => {
          if (X.get(J) !== V)
            return !1;
          let B = z(J);
          if (B && B.element === V.target.element && Y(B.input).signature === V.signature)
            return V.target = B, !0;
          return G(J), !1;
        }
      });
    }
    return { update: G, detach: Z, preview: $ };
  }

  // src/presentation/lampa/presenters/detail_ratings_presenter.ts
  function $X(z, Y = null) {
    let X = [];
    if (Y)
      X.push({ source: "tmdb", name: "TMDB", value: Y });
    for (let Z of o) {
      let $ = z[Z];
      if ($)
        X.push({ source: Z, name: p[Z].label.toUpperCase(), value: $ });
    }
    return X;
  }

  // src/presentation/lampa/presenters/poster_badge_presenter.ts
  function b0(z, Y = null) {
    let X = o.flatMap((Z) => {
      let $ = z[Z];
      return $ ? [p[Z].label + " " + $] : [];
    });
    if (Y)
      X.push("TMDB " + Y);
    return { labels: X };
  }

  // src/presentation/lampa/views/badge_view.ts
  var E8 = 28;
  function h0(z, Y) {
    let X = z.querySelector(":scope > ." + I.posterBadge);
    if (!Y.labels.length) {
      if (X?.remove(), z.classList.contains(I.posterHasRatings))
        z.classList.remove(I.posterHasRatings);
      if (z.classList.contains(I.posterHasCount))
        z.classList.remove(I.posterHasCount);
      return;
    }
    if (!X)
      X = z.ownerDocument.createElement("span"), X.className = I.posterBadge, z.appendChild(X);
    let Z = D8(X, Y.labels) > E8;
    if (X.classList.contains(I.compactBadge) !== Z)
      X.classList.toggle(I.compactBadge, Z);
    let $ = z.querySelector(":scope > " + D.posterNativeVote)?.textContent?.trim(), G = !!$ && !/^([0-9]([.,][0-9]+)?|10([.,]0+)?)$/.test($);
    if (z.classList.contains(I.posterHasCount) !== G)
      z.classList.toggle(I.posterHasCount, G);
    if (!z.classList.contains(I.posterHasRatings))
      z.classList.add(I.posterHasRatings);
  }
  function D8(z, Y) {
    let X = Y.join(" · ");
    if (z.textContent !== X)
      z.replaceChildren(...Y.flatMap((Z, $) => {
        let G = z.ownerDocument.createElement("span");
        return G.textContent = Z, $ ? [" · ", G] : [G];
      }));
    return X.length;
  }

  // src/presentation/lampa/views/score_blocks.ts
  function K8(z, Y, X) {
    let Z = z.createElement("div");
    return Z.className = D.detailScoreClass + " " + X, Z.dataset.lprSource = Y.source, Z.appendChild(z.createElement("div")), Z.appendChild(z.createElement("div")).textContent = Y.name, Z;
  }
  function KY(z, Y, X, Z = null) {
    let $ = z.querySelectorAll(":scope > ." + X), G = new Map(Array.from($, (J) => [J.dataset.lprSource, J]));
    for (let [J, N] of G)
      if (!Y.some((W) => W.source === J))
        N.remove();
    for (let J of [...Y].reverse()) {
      let N = G.get(J.source) ?? K8(z.ownerDocument, J, X), W = N.firstElementChild;
      if (W.textContent !== J.value)
        W.textContent = J.value;
      if (!N.parentNode || Z && N.nextElementSibling !== Z)
        z.insertBefore(N, Z);
      Z = N;
    }
  }

  // src/presentation/lampa/views/detail_ratings_view.ts
  function y0(z, Y) {
    let X = z.querySelector(D.detailLabels.split(", ").map((Z) => ":scope > " + Z).join(", "));
    KY(z, Y, I.detailScore, X), z.classList.toggle(I.detailActive, Y.length > 0);
  }

  // src/presentation/lampa/views/feed_ratings_view.ts
  function L8(z, Y, X) {
    let Z = z.previousElementSibling, $ = Z?.classList.contains(I.feedMetadata) ? Z : null;
    if (!X || Y === z.textContent) {
      $?.remove();
      return;
    }
    let G = $ ?? z.ownerDocument.createElement("div");
    if (!$)
      G.className = I.feedMetadata, z.before(G);
    if (G.textContent !== Y)
      G.textContent = Y;
  }
  function v0(z, Y, X, Z) {
    let $ = z.querySelector(":scope > ." + I.feedRow);
    if (Y)
      L8(Y, X, Z.length > 0);
    if (!Z.length) {
      $?.remove();
      return;
    }
    let G = $ ?? z.ownerDocument.createElement("div");
    if (!$)
      G.className = I.feedRow;
    let J = z.querySelector(":scope > " + D.feedLabel);
    if (!$ || J && G.nextElementSibling !== J)
      z.insertBefore(G, J);
    KY(G, Z, I.feedScore);
  }

  // src/presentation/lampa/controllers/rating_targets.ts
  function g0(z, Y, X) {
    return (Z) => {
      let $ = z.has(Z), G = I0(Z, $);
      if (!G)
        return null;
      if ($)
        return {
          element: G,
          input: u(z.get(Z)),
          priority: () => "detail",
          show: (J, N) => y0(G, $X(J, N))
        };
      if (zX(Z)) {
        let { input: J, metadata: N, info: W } = Y(Z);
        return {
          element: G,
          input: J,
          priority: () => X(Z) ? "visible" : "background",
          show: (H, V) => v0(G, W, N, $X(H, V))
        };
      }
      return {
        element: G,
        input: R0(Z),
        priority: () => X(Z) ? "visible" : "background",
        show: (J, N) => h0(G, b0(J, N))
      };
    };
  }

  // src/presentation/lampa/controllers/poster_controller.ts
  function m0(z, Y, X) {
    let Z = /* @__PURE__ */ new WeakMap;
    w0(X);
    let $ = O0(z, X, O), G = E0(z, () => W.sync()), J = g0(Z, $.read, (A) => E(A)), N = S0(z, () => {
      W.stop(), O();
    }, async () => {
      W.stop();
      try {
        await Y.clear();
      } finally {
        for (let A of K)
          V(A);
        O();
      }
    }), W = f0(Y, () => $.current() ?? G(), N), { update: H, detach: V, preview: B } = k0(J, (A, _) => Y.prepare(A, N(), _)), { visible: K, observe: L, inViewport: E, redrawPreviews: U } = T0(X, H, V, (A) => Z.has(A), C0, W.sync, B);
    function O() {
      for (let A of K)
        H(A);
      U(), W.sync();
    }
    P0(z, (A, _) => {
      let Q = j0(A);
      if (!Q)
        return;
      if (Z.set(Q, _), L(Q), K.has(Q))
        H(Q);
    }), F0(z, O);
  }

  // src/presentation/lampa/host/lampa_catalogs.ts
  var p0 = Object.freeze(["cub", "tmdb"]);

  // src/presentation/lampa/host/lampa_cub_connection.ts
  var d0 = (z) => typeof z === "string" ? z : "";
  function l0(z) {
    return {
      domain: () => d0(z.Manifest?.cub_domain),
      apiKey: () => d0(z.TMDB?.key?.()),
      language: () => z.Storage.field("tmdb_lang"),
      useHost: () => {
        let Y = z.Storage.field("tmdb_proxy_api");
        if (Y != null && typeof Y !== "string")
          return !0;
        let X = z.Storage.field("proxy_tmdb");
        return !!Y?.trim() && X !== !1 && X !== "false";
      },
      createRequest: () => new z.Reguest
    };
  }

  // src/presentation/lampa/host/lampa_ready.ts
  function u0(z, Y) {
    let X = window.Lampa;
    if (!X)
      return;
    let Z = () => {
      if (window.lampaPosterRatingsLoaded)
        return;
      window.lampaPosterRatingsLoaded = !0, z(X);
    };
    if (window.appready)
      Z();
    else
      X.Listener.follow("app", ($) => {
        if (Y($))
          Z();
      });
  }

  // src/bootstrap.ts
  u0((z) => {
    let Y;
    try {
      Y = window.indexedDB;
    } catch {}
    let X = zZ(A0, window), Z = l0(z), $ = cZ({
      direct: sZ(window),
      native: HY(Z.createRequest),
      useHost: Z.useHost,
      rateLimited: () => X.measure?.("rateLimited"),
      probe: () => X.measure?.("probes"),
      attempt: (J) => X.measure?.(J === "direct" ? "directAttempts" : "nativeAttempts"),
      fallback: () => X.report({ code: "ratings_source.native_fallback" })
    }), G = pZ({
      lifecycle: cX,
      dispatch: CX,
      queries: jX,
      openChannel: eX,
      repository: B0(Y),
      source: z0(Z, $),
      clock: Q0,
      scheduler: U0,
      diagnostics: X,
      tmdbCatalogs: p0
    });
    m0(z, G, document);
  }, _0);
})();

})((()=>{
  try {
    const native = window.AbortController;
    if (typeof native === 'function' && typeof native.prototype?.abort === 'function') return native;
  } catch {}
  const module = { exports: {} };
  const exports = module.exports;
  var g=Object.create;var{getPrototypeOf:l,defineProperty:W,getOwnPropertyNames:L,getOwnPropertyDescriptor:d}=Object,S=Object.prototype.hasOwnProperty;function B(q){return this[q]}var p,i,v=(q,z,G)=>{var H=q!=null&&typeof q==="object";if(H){var J=z?p??=new WeakMap:i??=new WeakMap,Q=J.get(q);if(Q)return Q}G=q!=null?g(l(q)):{};let X=z||!q||!q.__esModule?W(G,"default",{value:q,enumerable:!0}):G;for(let V of L(q))if(!S.call(X,V))W(X,V,{get:B.bind(q,V),enumerable:!0});if(H)J.set(q,X);return X},s=(q)=>{var z=(f??=new WeakMap).get(q),G;if(z)return z;if(z=W({},"__esModule",{value:!0}),q&&typeof q==="object"||typeof q==="function"){for(var H of L(q))if(!S.call(z,H))W(z,H,{get:B.bind(q,H),enumerable:!(G=d(q,H))||G.enumerable})}return f.set(q,z),z},f,o=(q,z)=>()=>(z||q((z={exports:{}}).exports,z),z.exports);var a=(q)=>q;function r(q,z){this[q]=a.bind(null,z)}var n=(q,z)=>{for(var G in z)W(q,G,{get:z[G],enumerable:!0,configurable:!0,set:r.bind(z,G)})};var m=o((D,h)=>{Object.defineProperty(D,"__esModule",{value:!0});var A=new WeakMap,P=new WeakMap;function K(q){let z=A.get(q);return console.assert(z!=null,"'this' is expected an Event object, but got",q),z}function k(q){if(q.passiveListener!=null){if(typeof console<"u"&&typeof console.error==="function")console.error("Unable to preventDefault inside passive event listener invocation.",q.passiveListener);return}if(!q.event.cancelable)return;if(q.canceled=!0,typeof q.event.preventDefault==="function")q.event.preventDefault()}function _(q,z){A.set(this,{eventTarget:q,event:z,eventPhase:2,currentTarget:q,canceled:!1,stopped:!1,immediateStopped:!1,passiveListener:null,timeStamp:z.timeStamp||Date.now()}),Object.defineProperty(this,"isTrusted",{value:!1,enumerable:!0});let G=Object.keys(z);for(let H=0;H<G.length;++H){let J=G[H];if(!(J in this))Object.defineProperty(this,J,u(J))}}_.prototype={get type(){return K(this).event.type},get target(){return K(this).eventTarget},get currentTarget(){return K(this).currentTarget},composedPath(){let q=K(this).currentTarget;if(q==null)return[];return[q]},get NONE(){return 0},get CAPTURING_PHASE(){return 1},get AT_TARGET(){return 2},get BUBBLING_PHASE(){return 3},get eventPhase(){return K(this).eventPhase},stopPropagation(){let q=K(this);if(q.stopped=!0,typeof q.event.stopPropagation==="function")q.event.stopPropagation()},stopImmediatePropagation(){let q=K(this);if(q.stopped=!0,q.immediateStopped=!0,typeof q.event.stopImmediatePropagation==="function")q.event.stopImmediatePropagation()},get bubbles(){return Boolean(K(this).event.bubbles)},get cancelable(){return Boolean(K(this).event.cancelable)},preventDefault(){k(K(this))},get defaultPrevented(){return K(this).canceled},get composed(){return Boolean(K(this).event.composed)},get timeStamp(){return K(this).timeStamp},get srcElement(){return K(this).eventTarget},get cancelBubble(){return K(this).stopped},set cancelBubble(q){if(!q)return;let z=K(this);if(z.stopped=!0,typeof z.event.cancelBubble==="boolean")z.event.cancelBubble=!0},get returnValue(){return!K(this).canceled},set returnValue(q){if(!q)k(K(this))},initEvent(){}};Object.defineProperty(_.prototype,"constructor",{value:_,configurable:!0,writable:!0});if(typeof window<"u"&&typeof window.Event<"u")Object.setPrototypeOf(_.prototype,window.Event.prototype),P.set(window.Event.prototype,_);function u(q){return{get(){return K(this).event[q]},set(z){K(this).event[q]=z},configurable:!0,enumerable:!0}}function t(q){return{value(){let z=K(this).event;return z[q].apply(z,arguments)},configurable:!0,enumerable:!0}}function e(q,z){let G=Object.keys(z);if(G.length===0)return q;function H(J,Q){q.call(this,J,Q)}H.prototype=Object.create(q.prototype,{constructor:{value:H,configurable:!0,writable:!0}});for(let J=0;J<G.length;++J){let Q=G[J];if(!(Q in q.prototype)){let V=typeof Object.getOwnPropertyDescriptor(z,Q).value==="function";Object.defineProperty(H.prototype,Q,V?t(Q):u(Q))}}return H}function N(q){if(q==null||q===Object.prototype)return _;let z=P.get(q);if(z==null)z=e(N(Object.getPrototypeOf(q)),q),P.set(q,z);return z}function qq(q,z){return new(N(Object.getPrototypeOf(z)))(q,z)}function zq(q){return K(q).immediateStopped}function Gq(q,z){K(q).eventPhase=z}function Hq(q,z){K(q).currentTarget=z}function w(q,z){K(q).passiveListener=z}var b=new WeakMap,C=1,y=2,O=3;function x(q){return q!==null&&typeof q==="object"}function M(q){let z=b.get(q);if(z==null)throw TypeError("'this' is expected an EventTarget object, but got another value.");return z}function Jq(q){return{get(){let G=M(this).get(q);while(G!=null){if(G.listenerType===O)return G.listener;G=G.next}return null},set(z){if(typeof z!=="function"&&!x(z))z=null;let G=M(this),H=null,J=G.get(q);while(J!=null){if(J.listenerType===O)if(H!==null)H.next=J.next;else if(J.next!==null)G.set(q,J.next);else G.delete(q);else H=J;J=J.next}if(z!==null){let Q={listener:z,listenerType:O,passive:!1,once:!1,next:null};if(H===null)G.set(q,Q);else H.next=Q}},configurable:!0,enumerable:!0}}function R(q,z){Object.defineProperty(q,`on${z}`,Jq(z))}function c(q){function z(){Y.call(this)}z.prototype=Object.create(Y.prototype,{constructor:{value:z,configurable:!0,writable:!0}});for(let G=0;G<q.length;++G)R(z.prototype,q[G]);return z}function Y(){if(this instanceof Y){b.set(this,new Map);return}if(arguments.length===1&&Array.isArray(arguments[0]))return c(arguments[0]);if(arguments.length>0){let q=Array(arguments.length);for(let z=0;z<arguments.length;++z)q[z]=arguments[z];return c(q)}throw TypeError("Cannot call a class as a function")}Y.prototype={addEventListener(q,z,G){if(z==null)return;if(typeof z!=="function"&&!x(z))throw TypeError("'listener' should be a function or an object.");let H=M(this),J=x(G),X=(J?Boolean(G.capture):Boolean(G))?C:y,V={listener:z,listenerType:X,passive:J&&Boolean(G.passive),once:J&&Boolean(G.once),next:null},Z=H.get(q);if(Z===void 0){H.set(q,V);return}let U=null;while(Z!=null){if(Z.listener===z&&Z.listenerType===X)return;U=Z,Z=Z.next}U.next=V},removeEventListener(q,z,G){if(z==null)return;let H=M(this),Q=(x(G)?Boolean(G.capture):Boolean(G))?C:y,X=null,V=H.get(q);while(V!=null){if(V.listener===z&&V.listenerType===Q){if(X!==null)X.next=V.next;else if(V.next!==null)H.set(q,V.next);else H.delete(q);return}X=V,V=V.next}},dispatchEvent(q){if(q==null||typeof q.type!=="string")throw TypeError('"event.type" should be a string.');let z=M(this),G=q.type,H=z.get(G);if(H==null)return!0;let J=qq(this,q),Q=null;while(H!=null){if(H.once)if(Q!==null)Q.next=H.next;else if(H.next!==null)z.set(G,H.next);else z.delete(G);else Q=H;if(w(J,H.passive?H.listener:null),typeof H.listener==="function")try{H.listener.call(this,J)}catch(X){if(typeof console<"u"&&typeof console.error==="function")console.error(X)}else if(H.listenerType!==O&&typeof H.listener.handleEvent==="function")H.listener.handleEvent(J);if(zq(J))break;H=H.next}return w(J,null),Gq(J,0),Hq(J,null),!J.defaultPrevented}};Object.defineProperty(Y.prototype,"constructor",{value:Y,configurable:!0,writable:!0});if(typeof window<"u"&&typeof window.EventTarget<"u")Object.setPrototypeOf(Y.prototype,window.EventTarget.prototype);D.defineEventAttribute=R;D.EventTarget=Y;D.default=Y;h.exports=Y;h.exports.EventTarget=h.exports.default=Y;h.exports.defineEventAttribute=R});var Vq={};n(Vq,{default:()=>Xq,AbortSignal:()=>$,AbortController:()=>I});module.exports=s(Vq);var F=v(m(),1);class $ extends F.EventTarget{constructor(){super();throw TypeError("AbortSignal cannot be constructed directly")}get aborted(){let q=j.get(this);if(typeof q!=="boolean")throw TypeError(`Expected 'this' to be an 'AbortSignal' object, but got ${this===null?"null":typeof this}`);return q}}F.defineEventAttribute($.prototype,"abort");function Kq(){let q=Object.create($.prototype);return F.EventTarget.call(q),j.set(q,!1),q}function Qq(q){if(j.get(q)!==!1)return;j.set(q,!0),q.dispatchEvent({type:"abort"})}var j=new WeakMap;Object.defineProperties($.prototype,{aborted:{enumerable:!0}});if(typeof Symbol==="function"&&typeof Symbol.toStringTag==="symbol")Object.defineProperty($.prototype,Symbol.toStringTag,{configurable:!0,value:"AbortSignal"});class I{constructor(){E.set(this,Kq())}get signal(){return T(this)}abort(){Qq(T(this))}}var E=new WeakMap;function T(q){let z=E.get(q);if(z==null)throw TypeError(`Expected 'this' to be an 'AbortController' object, but got ${q===null?"null":typeof q}`);return z}Object.defineProperties(I.prototype,{signal:{enumerable:!0},abort:{enumerable:!0}});if(typeof Symbol==="function"&&typeof Symbol.toStringTag==="symbol")Object.defineProperty(I.prototype,Symbol.toStringTag,{configurable:!0,value:"AbortController"});var Xq=I;

  return module.exports.default;
})());
