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
  var k = /* @__PURE__ */ ((z) => typeof require < "u" ? require : typeof Proxy < "u" ? new Proxy(z, {
    get: (Y, X) => (typeof require < "u" ? require : Y)[X]
  }) : z)(function(z) {
    if (typeof require < "u")
      return require.apply(this, arguments);
    throw Error('Dynamic require of "' + z + '" is not supported');
  });
  // node_modules/@tanstack/query-core/build/modern/subscribable.js
  var a = class {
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
  var i0 = class extends a {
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
  }, uz = new i0;

  // node_modules/@tanstack/query-core/build/modern/timeoutManager.js
  var a0 = {
    setTimeout: (z, Y) => setTimeout(z, Y),
    clearTimeout: (z) => clearTimeout(z),
    setInterval: (z, Y) => setInterval(z, Y),
    clearInterval: (z) => clearInterval(z)
  }, r0 = class {
    #z = a0;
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
  }, Tz = new r0;
  function HX(z) {
    setTimeout(z, 0);
  }

  // node_modules/@tanstack/query-core/build/modern/notifyManager.js
  var t0 = HX;
  function e0() {
    let z = [], Y = 0, X = (N) => {
      N();
    }, Z = (N) => {
      N();
    }, $ = t0, G = (N) => {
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
  var C = e0();

  // node_modules/@tanstack/query-core/build/modern/utils.js
  var IY = typeof window > "u" || "Deno" in globalThis;
  function f() {}
  function UX(z, Y) {
    return typeof z === "function" ? z(Y) : z;
  }
  function AX(z) {
    return typeof z === "number" && z >= 0 && z !== 1 / 0;
  }
  function QX(z, Y) {
    return Math.max(z + (Y || 0) - Date.now(), 0);
  }
  function Xz(z, Y) {
    return typeof z === "function" ? z(Y) : z;
  }
  function cz(z, Y) {
    let { type: X = "all", exact: Z, fetchStatus: $, predicate: G, queryKey: J, stale: N } = z;
    if (J) {
      if (Z) {
        if (Y.queryHash !== xz(J, Y.options))
          return !1;
      } else if (!r(Y.queryKey, J))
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
  function nz(z, Y) {
    let { exact: X, status: Z, predicate: $, mutationKey: G } = z;
    if (G) {
      if (!Y.options.mutationKey)
        return !1;
      if (X) {
        if (m(Y.options.mutationKey) !== m(G))
          return !1;
      } else if (!r(Y.options.mutationKey, G))
        return !1;
    }
    if (Z && Y.state.status !== Z)
      return !1;
    if ($ && !$(Y))
      return !1;
    return !0;
  }
  function xz(z, Y) {
    return (Y?.queryKeyHashFn || m)(z);
  }
  function m(z) {
    return JSON.stringify(z, (Y, X) => PY(X) ? Object.keys(X).sort().reduce((Z, $) => {
      return Z[$] = X[$], Z;
    }, {}) : X);
  }
  function r(z, Y) {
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
          if (!r(z[Z], Y[Z]))
            return !1;
        return !0;
      }
      let X = Object.keys(Y);
      for (let Z of X)
        if (!r(z[Z], Y[Z]))
          return !1;
      return !0;
    }
    return !1;
  }
  var z6 = Object.prototype.hasOwnProperty;
  function MY(z, Y, X = 0) {
    if (z === Y)
      return z;
    if (X > 500)
      return Y;
    let Z = BX(z) && BX(Y);
    if (!Z && !(PY(z) && PY(Y)))
      return Y;
    let $ = (Z ? z : Object.keys(z)).length, G = Z ? Y : Object.keys(Y), J = G.length, N = Z ? Array(J) : {}, W = 0;
    for (let H = 0;H < J; H++) {
      let B = Z ? H : G[H], V = z[B], U = Y[B];
      if (V === U) {
        if (N[B] = V, Z ? H < $ : z6.call(z, B))
          W++;
        continue;
      }
      if (V === null || U === null || typeof V !== "object" || typeof U !== "object") {
        N[B] = U;
        continue;
      }
      let D = MY(V, U, X + 1);
      if (N[B] = D, D === V)
        W++;
    }
    return $ === J && W === $ ? z : N;
  }
  function BX(z) {
    return Array.isArray(z) && z.length === Object.keys(z).length;
  }
  function PY(z) {
    if (!VX(z))
      return !1;
    let Y = Object.getPrototypeOf(z), X = Y?.constructor;
    if (X === void 0)
      return !0;
    if (typeof X !== "function")
      return !1;
    let Z = X.prototype;
    if (!VX(Z))
      return !1;
    if (!Z.hasOwnProperty("isPrototypeOf"))
      return !1;
    if (Y !== Object.prototype)
      return !1;
    return !0;
  }
  function VX(z) {
    return Object.prototype.toString.call(z) === "[object Object]";
  }
  function DX(z) {
    return new Promise((Y) => {
      Tz.setTimeout(Y, z);
    });
  }
  function EX(z, Y, X) {
    if (typeof X.structuralSharing === "function")
      return X.structuralSharing(z, Y);
    else if (X.structuralSharing !== !1)
      return MY(z, Y);
    return Y;
  }
  function RY(z, Y, X, Z) {
    let $ = Z ? [Y, ...z] : [...z, Y];
    if (X && $.length > X)
      return Z ? $.slice(0, X) : $.slice(-X);
    return $;
  }
  var Vz = Symbol();
  function oz(z, Y) {
    if (!z.queryFn && Y?.initialPromise)
      return () => Y.initialPromise;
    if (!z.queryFn || z.queryFn === Vz)
      return () => Promise.reject(/* @__PURE__ */ Error(`Missing queryFn: '${z.queryHash}'`));
    return z.queryFn;
  }
  var Sz = Symbol();
  function KX(z, Y, X, Z) {
    let $ = !1, G;
    return Object.defineProperties(z, {
      [Sz]: { value: Z },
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
  var Y6 = () => IY, sz = () => Y6();

  // node_modules/@tanstack/query-core/build/modern/removable.js
  var iz = class {
    #z;
    destroy() {
      this.clearGcTimeout();
    }
    scheduleGc() {
      if (this.clearGcTimeout(), AX(this.gcTime))
        this.#z = Tz.setTimeout(() => {
          this.optionalRemove();
        }, this.gcTime);
    }
    updateGcTime(z) {
      this.gcTime = Math.max(this.gcTime || 0, z ?? (sz() ? 1 / 0 : 300000));
    }
    clearGcTimeout() {
      if (this.#z !== void 0)
        Tz.clearTimeout(this.#z), this.#z = void 0;
    }
  };

  // node_modules/@tanstack/query-core/build/modern/onlineManager.js
  var X6 = class extends a {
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
  }, Uz = new X6;

  // node_modules/@tanstack/query-core/build/modern/retryer.js
  function Z6(z) {
    return Math.min(1000 * 2 ** z, 30000);
  }
  function jY(z) {
    return (z ?? "online") === "online" ? Uz.isOnline() : !0;
  }
  var Az = class extends Error {
    constructor(z) {
      super("CancelledError");
      this.revert = z?.revert, this.silent = z?.silent;
    }
  };
  function TY(z) {
    return z instanceof Az;
  }
  function az(z) {
    let Y = !1, X = 0, Z, $ = "pending", G, J, N = new Promise((O, E) => {
      G = O, J = E;
    });
    N.catch(f);
    let W = () => $ !== "pending", H = (O) => {
      if (!W()) {
        let E = new Az(O);
        A(E), z.onCancel?.(E);
      }
    }, B = () => {
      Y = !0;
    }, V = () => {
      Y = !1;
    }, U = () => uz.isFocused() && (z.networkMode === "always" || Uz.isOnline()) && z.canRun(), D = () => jY(z.networkMode) && z.canRun(), Q = (O) => {
      if (!W())
        Z?.(), $ = "resolved", G(O);
    }, A = (O) => {
      if (!W())
        Z?.(), $ = "rejected", J(O);
    }, _ = (O) => {
      return new Promise((E) => {
        Z = (F) => {
          if (W() || O())
            E(F);
        }, z.onPause?.();
      }).then(() => {
        if (Z = void 0, !W())
          z.onContinue?.();
      });
    }, L = () => {
      if (W())
        return;
      let O, E = X === 0 ? z.initialPromise : void 0;
      try {
        O = E ?? z.fn();
      } catch (F) {
        O = Promise.reject(F);
      }
      Promise.resolve(O).then(Q).catch((F) => {
        if (W())
          return;
        let P = z.retry ?? (sz() ? 0 : 3), M = z.retryDelay ?? Z6, q = typeof M === "function" ? M(X, F) : M, v = P === !0 || typeof P === "number" && X < P || typeof P === "function" && P(X, F);
        if (Y || !v) {
          A(F);
          return;
        }
        X++, z.onFail?.(X, F), DX(q).then(() => {
          return W() || U() ? void 0 : _(U);
        }).then(() => {
          if (Y)
            A(F);
          else
            L();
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
      cancelRetry: B,
      continueRetry: V,
      canStart: D,
      start: () => {
        if (D())
          L();
        else
          _(D).then(L);
        return N;
      }
    };
  }

  // node_modules/@tanstack/query-core/build/modern/mutation.js
  var LX = class extends iz {
    #z;
    #Y;
    #X;
    #Z;
    constructor(z) {
      super();
      this.#z = z.client, this.mutationId = z.mutationId, this.#X = z.mutationCache, this.#Y = [], this.state = z.state || $6(), this.setOptions(z.options), this.scheduleGc();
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
      }, Z = this.#Z = az({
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
  function $6() {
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
  var OX = class extends a {
    #z;
    #Y;
    #X;
    constructor(z = {}) {
      super();
      this.config = z, this.#z = /* @__PURE__ */ new Set, this.#Y = /* @__PURE__ */ new Map, this.#X = 0;
    }
    build(z, Y, X) {
      let Z = new LX({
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
      let Y = rz(z);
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
        let Y = rz(z);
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
      let Y = rz(z);
      if (typeof Y === "string") {
        let X = this.#Y.get(Y)?.find((Z) => Z.state.status === "pending");
        return !X || X === z;
      } else
        return !0;
    }
    runNext(z) {
      let Y = rz(z);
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
      return this.getAll().find((X) => nz(Y, X));
    }
    findAll(z = {}) {
      return this.getAll().filter((Y) => nz(z, Y));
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
      return C.batch(() => Promise.all(z.map((Y) => Y.continue().catch(f))));
    }
  };
  function rz(z) {
    return z.options.scope?.id;
  }

  // node_modules/@tanstack/query-core/build/modern/infiniteQueryBehavior.js
  function FX(z) {
    return { onFetch: (Y, X) => {
      let Z = Y.options, $ = Y.fetchOptions?.meta?.fetchMore?.direction, G = Y.state.data?.pages || [], J = Y.state.data?.pageParams || [], N = {
        pages: [],
        pageParams: []
      }, W = 0, H = async () => {
        let B = !1, V = Y, U = (A) => {
          KX(A, () => Y.signal, () => B = !0, V[Sz]);
        }, D = oz(Y.options, Y.fetchOptions), Q = async (A, _, L) => {
          if (B)
            return Promise.reject(Y.signal.reason);
          if (_ == null && A.pages.length)
            return Promise.resolve(A);
          let E = (() => {
            let M = {
              client: Y.client,
              queryKey: Y.queryKey,
              pageParam: _,
              direction: L ? "backward" : "forward",
              meta: Y.options.meta
            };
            return U(M), M;
          })(), F = await D(E), { maxPages: P } = Y.options;
          return {
            pages: RY(A.pages, F, P, L),
            pageParams: RY(A.pageParams, _, P, L)
          };
        };
        if ($ && G.length) {
          let A = $ === "backward", _ = A ? G6 : _X, L = {
            pages: G,
            pageParams: J
          };
          N = await Q(L, _(Z, L), A);
        } else {
          let A = z ?? G.length;
          do {
            let _ = W === 0 ? J[0] === void 0 ? Z.initialPageParam : J[0] : _X(Z, N);
            if (W > 0 && _ == null)
              break;
            N = await Q(N, _), W++;
          } while (W < A);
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
  function _X(z, { pages: Y, pageParams: X }) {
    let Z = Y.length - 1;
    return Y.length > 0 ? z.getNextPageParam(Y[Z], Y, X[Z], X) : void 0;
  }
  function G6(z, { pages: Y, pageParams: X }) {
    return Y.length > 0 ? z.getPreviousPageParam?.(Y[0], Y, X[0], X) : void 0;
  }

  // node_modules/@tanstack/query-core/build/modern/query.js
  var MX = class extends iz {
    #z;
    #Y;
    #X;
    #Z;
    #J;
    #$;
    #W;
    #U;
    #B;
    constructor(z) {
      super();
      this.#B = !1, this.#U = z.defaultOptions, this.setOptions(z.options), this.observers = [], this.#J = z.client, this.#Z = this.#J.getQueryCache(), this.queryKey = z.queryKey, this.queryHash = z.queryHash, this.#Y = IX(this.options), this.state = z.state ?? this.#Y, this.scheduleGc();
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
        let Y = IX(this.options);
        if (Y.data !== void 0)
          this.setState(PX(Y.data, Y.dataUpdatedAt)), this.#Y = Y;
      }
    }
    optionalRemove() {
      if (!this.observers.length && this.state.fetchStatus === "idle")
        this.#Z.remove(this);
    }
    setData(z, Y) {
      let X = EX(this.state.data, z, this.options);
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
      return this.#$?.cancel(z), Y ? Y.then(f).catch(f) : Promise.resolve();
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
      return this.observers.some((z) => Xz(z.options.enabled, this) !== !1);
    }
    isDisabled() {
      if (this.getObserversCount() > 0)
        return !this.isActive();
      return this.options.queryFn === Vz || !this.isFetched();
    }
    isFetched() {
      return this.state.dataUpdateCount + this.state.errorUpdateCount > 0;
    }
    isStatic() {
      if (this.state.data === void 0)
        return !1;
      if (this.getObserversCount() > 0)
        return this.observers.some((z) => Xz(z.options.staleTime, this) === "static");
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
      return !QX(this.state.dataUpdatedAt, z);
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
            if (this.#B || this.state.fetchStatus === "paused" && this.state.status === "pending")
              this.#$.cancel({ revert: !0 });
            else
              this.#$.cancelRetry();
          this.#D();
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
        let H = this.observers.find((B) => B.options.queryFn);
        if (H)
          this.setOptions(H.options);
      }
      let X = new AbortController, Z = (H) => {
        Object.defineProperties(H, {
          [Sz]: {
            value: X.signal,
            enumerable: !0
          },
          signal: {
            enumerable: !0,
            get: () => {
              return this.#B = !0, X.signal;
            }
          }
        });
      }, $ = () => {
        let H = oz(this.options, Y), V = (() => {
          let U = {
            client: this.#J,
            queryKey: this.queryKey,
            meta: this.meta
          };
          return Z(U), U;
        })();
        if (this.#B = !1, this.options.persister)
          return this.options.persister(H, V, this);
        return H(V);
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
      if ((this.#z === "infinite" ? FX(this.options.pages) : this.options.behavior)?.onFetch(J, this), this.#X = this.state, this.state.fetchStatus === "idle" || this.state.fetchMeta !== J.fetchOptions?.meta)
        this.#N({
          type: "fetch",
          meta: J.fetchOptions?.meta
        });
      let N = this.#$ = az({
        initialPromise: Y?.initialPromise,
        fn: J.fetchFn,
        onCancel: (H) => {
          if (H instanceof Az && H.revert)
            this.setState({
              ...this.#X,
              fetchStatus: "idle"
            });
          X.abort();
        },
        onFail: (H, B) => {
          this.#N({
            type: "failed",
            failureCount: H,
            error: B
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
          if (H instanceof Az) {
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
          this.#D();
        }
      })();
      return this.#W = W, N.start(), W;
    }
    #D() {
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
              ...J6(X.data, this.options),
              fetchMeta: z.meta ?? null
            };
          case "success": {
            let Z = {
              ...X,
              ...PX(z.data, z.dataUpdatedAt),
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
  function J6(z, Y) {
    return {
      fetchFailureCount: 0,
      fetchFailureReason: null,
      fetchStatus: jY(Y.networkMode) ? "fetching" : "paused",
      ...z === void 0 && {
        error: null,
        status: "pending"
      }
    };
  }
  function PX(z, Y) {
    return {
      data: z,
      dataUpdatedAt: Y ?? Date.now(),
      error: null,
      isInvalidated: !1,
      status: "success"
    };
  }
  function IX(z) {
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
  var RX = class extends a {
    #z;
    constructor(z = {}) {
      super();
      this.config = z, this.#z = /* @__PURE__ */ new Map;
    }
    build(z, Y, X) {
      let Z = Y.queryKey, $ = Y.queryHash ?? xz(Z, Y), G = this.get($);
      if (!G)
        G = new MX({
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
      return this.getAll().find((X) => cz(Y, X));
    }
    findAll(z = {}) {
      let Y = this.getAll();
      return Object.keys(z).length > 0 ? Y.filter((X) => cz(z, X)) : Y;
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
  var xY = class {
    #z;
    #Y;
    #X;
    #Z;
    #J;
    #$;
    #W;
    #U;
    constructor(z = {}) {
      this.#z = z.queryCache || new RX, this.#Y = z.mutationCache || new OX, this.#X = z.defaultOptions || {}, this.#Z = /* @__PURE__ */ new Map, this.#J = /* @__PURE__ */ new Map, this.#$ = 0;
    }
    mount() {
      if (this.#$++, this.#$ !== 1)
        return;
      this.#W = uz.subscribe(async (z) => {
        if (z)
          await this.resumePausedMutations(), this.#z.onFocus();
      }), this.#U = Uz.subscribe(async (z) => {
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
      if (z.revalidateIfStale && X.isStaleByTime(Xz(Y.staleTime, X)))
        this.prefetchQuery(Y);
      return Promise.resolve(Z);
    }
    getQueriesData(z) {
      return this.#z.findAll(z).map(({ queryKey: Y, state: X }) => {
        return [Y, X.data];
      });
    }
    setQueryData(z, Y, X) {
      let Z = this.defaultQueryOptions({ queryKey: z }), $ = this.#z.get(Z.queryHash)?.state.data, G = UX(Y, $);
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
      return Promise.all(Z).then(f).catch(f);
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
          G = G.catch(f);
        return J ? Promise.resolve() : G;
      }));
      return Promise.all(Z).then(f);
    }
    async query(z) {
      let Y = this.defaultQueryOptions(z);
      if (Y.retry === void 0)
        Y.retry = !1;
      let X = this.#z.build(this, Y), Z = X.isStaleByTime(Xz(Y.staleTime, X)) ? await X.fetch(Y) : X.state.data, $ = Y.select;
      if ($)
        return $(Z);
      return Z;
    }
    fetchQuery(z) {
      let Y = this.defaultQueryOptions(z);
      if (Y.retry === void 0)
        Y.retry = !1;
      let X = this.#z.build(this, Y);
      return X.isStaleByTime(Xz(Y.staleTime, X)) ? X.fetch(Y) : Promise.resolve(X.state.data);
    }
    prefetchQuery(z) {
      return this.fetchQuery(z).then(f).catch(f);
    }
    infiniteQuery(z) {
      return z._type = "infinite", this.query(z);
    }
    fetchInfiniteQuery(z) {
      return z._type = "infinite", this.fetchQuery(z);
    }
    prefetchInfiniteQuery(z) {
      return this.fetchInfiniteQuery(z).then(f).catch(f);
    }
    ensureInfiniteQueryData(z) {
      return z._type = "infinite", this.ensureQueryData(z);
    }
    resumePausedMutations() {
      if (Uz.isOnline())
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
      this.#Z.set(m(z), {
        queryKey: z,
        defaultOptions: Y
      });
    }
    getQueryDefaults(z) {
      let Y = [...this.#Z.values()], X = {};
      return Y.forEach((Z) => {
        if (r(z, Z.queryKey))
          Object.assign(X, Z.defaultOptions);
      }), X;
    }
    setMutationDefaults(z, Y) {
      this.#J.set(m(z), {
        mutationKey: z,
        defaultOptions: Y
      });
    }
    getMutationDefaults(z) {
      let Y = [...this.#J.values()], X = {};
      return Y.forEach((Z) => {
        if (r(z, Z.mutationKey))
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
        Y.queryHash = xz(Y.queryKey, Y);
      if (Y.refetchOnReconnect === void 0)
        Y.refetchOnReconnect = Y.networkMode !== "always";
      if (Y.throwOnError === void 0)
        Y.throwOnError = !!Y.suspense;
      if (!Y.networkMode && Y.persister)
        Y.networkMode = "offlineFirst";
      if (Y.queryFn === Vz)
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
  class p extends Error {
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
  function jX() {
    return new xY({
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
  function _6() {
    let z = jX();
    return {
      get: (Y) => z.getQueryData([Y]),
      put(Y, X) {
        z.setQueryData([Y], X);
      },
      remove(Y) {
        let X = z.getQueryCache().get(m([Y]));
        if (X)
          z.getQueryCache().remove(X);
      },
      clear: () => z.clear()
    };
  }
  function F6() {
    let z = jX(), Y = z.getQueryCache();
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
        }), J = Y.get(m($));
        return G.catch((N) => {
          throw new p(TY(N) ? "cancelled" : "failed", N);
        }).finally(() => {
          if (J && Y.get(m($)) === J)
            Y.remove(J);
        });
      },
      cancel(X) {
        let Z = Y.get(m([X]));
        if (Z)
          Y.remove(Z);
      },
      clear: () => z.clear(),
      pending: () => Y.getAll().length
    };
  }
  var TX = Object.freeze({ records: _6, requests: F6 });

  // node_modules/p-queue/dist/lower-bound.js
  function qY(z, Y, X) {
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
  var P6 = 100;

  class qz {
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
      else if (this.#Y > P6 && this.#Y > this.#z.length / 2)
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
      let J = qY(this.#z, G, (N, W) => N.priority === W.priority ? 0 : W.priority - N.priority);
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
  var tz = 2147483647, xX = globalThis.process?.getBuiltinModule?.("node:async_hooks"), I6 = (z) => {
    if (xX === void 0)
      return z;
    let Y = new xX.AsyncResource("PQueueTask");
    return () => Y.runInAsyncScope(z);
  }, SX = (z) => {
    if (z !== void 0 && !(Number.isFinite(z) && z > 0 && z <= tz))
      throw TypeError(`Expected \`timeout\` to be a positive finite number up to ${tz}, got \`${z}\` (${typeof z})`);
  }, CX = (z, Y) => {
    if (!(typeof Y === "number" && Y >= 1 && (Y === 1 / 0 || Number.isInteger(Y))))
      throw TypeError(`Expected \`${z}\` to be an integer from 1 and up or \`Infinity\`, got \`${String(Y)}\` (${typeof Y})`);
  }, M6 = (z, Y, X) => {
    if (CX("intervalCap", Y), !(Number.isFinite(z) && z >= 0))
      throw TypeError(`Expected \`interval\` to be a finite number >= 0, got \`${String(z)}\` (${typeof z})`);
    if (Y !== 1 / 0 && z > tz)
      throw TypeError(`Expected \`interval\` to be at most ${tz} with an \`intervalCap\`, got \`${z}\``);
    if (X && z === 0)
      throw TypeError("The `strict` option requires a non-zero `interval`");
    if (X && Y === 1 / 0)
      throw TypeError("The `strict` option requires a finite `intervalCap`");
  };

  class ez extends EventTarget {
    #z;
    #Y;
    #X = 0;
    #Z;
    #J = !1;
    #$ = !1;
    #W;
    #U = 0;
    #B;
    #D;
    #N;
    #A = [];
    #Q = 0;
    #G;
    #M;
    #H = 0;
    #P;
    #E;
    #d = 1n;
    #R = /* @__PURE__ */ new Set;
    #O = /* @__PURE__ */ new Map;
    #K = /* @__PURE__ */ new Set;
    #j;
    constructor(z) {
      super();
      globalThis.process?.getBuiltinModule?.("node:events")?.setMaxListeners(1 / 0, this);
      let { carryoverIntervalCount: Y = !1, intervalCap: X = 1 / 0, interval: Z = 0, concurrency: $ = 1 / 0, autoStart: G = !0, queueClass: J = qz, strict: N = !1, timeout: W } = z ?? {};
      M6(Z, X, N), this.#z = Y, this.#Y = X === 1 / 0 || Z === 0, this.#Z = X, this.#W = Z, this.#N = N, this.#M = J, this.#G = new this.#M, this.concurrency = $, this.timeout = W, this.#E = !G, this.#u();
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
    #V(z, Y) {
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
      return (this.#B === void 0 && this.#U <= z ? this.#x : this.#X) >= this.#Z;
    }
    get #x() {
      return this.#z ? this.#H : 0;
    }
    #I() {
      let z = this.#q;
      if (z === this.#J)
        return;
      this.#J = z, this.#V(z ? "rateLimit" : "rateLimitCleared");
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
      return this.#H < this.#P;
    }
    #s() {
      if (this.#H--, this.#H === 0)
        this.#V("pendingZero");
      this.#F(), this.#V("next");
    }
    #i() {
      if (this.#D = void 0, this.#m(), !this.#E)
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
      if (this.#B === void 0) {
        let Y = this.#U - z;
        if (Y <= 0)
          this.#X = this.#x;
        else
          return this.#k(Y), !0;
      }
      return !1;
    }
    #k(z) {
      if (this.#D !== void 0)
        return;
      this.#D = setTimeout(() => {
        this.#i();
      }, z);
    }
    #h() {
      if (this.#B === void 0)
        return;
      clearInterval(this.#B), this.#B = void 0;
    }
    #b() {
      if (this.#D === void 0)
        return;
      clearTimeout(this.#D), this.#D = void 0;
    }
    #y() {
      if (this.#h(), this.#V("empty"), this.#H > 0 || this.#G.size > 0)
        return;
      if (this.#b(), this.#N)
        this.#S(Date.now());
      this.#V("idle");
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
      if (this.#E) {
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
          this.#V("next");
          return;
        }
        return this.#V("active"), !0;
      }
      return !1;
    }
    #g() {
      if (this.#Y || this.#B !== void 0 || this.#N)
        return;
      this.#b(), this.#B = setInterval(() => {
        this.#m();
      }, this.#W), this.#U = Date.now() + this.#W;
    }
    #m() {
      if (!this.#N) {
        if (this.#B !== void 0)
          if (this.#X === 0 && this.#H === 0)
            this.#h();
          else
            this.#U = Date.now() + this.#W;
        this.#X = this.#x;
      }
      this.#F(), this.#_();
    }
    #F() {
      while (this.#v())
        ;
    }
    #p() {
      if (this.#G.size > 0)
        this.#F();
    }
    async#r(z, Y, X) {
      let Z = Y.id ?? (this.#d++).toString();
      if (Y = {
        timeout: this.#j,
        ...Y,
        id: Z
      }, SX(Y.timeout), Y.priority !== void 0 && (typeof Y.priority !== "number" || Number.isNaN(Y.priority)))
        throw TypeError(`Expected \`priority\` to be a number, got \`${String(Y.priority)}\` (${typeof Y.priority})`);
      return X.id = Z, X.priority = Y.priority ?? 0, new Promise(($, G) => {
        if (Y.signal?.aborted) {
          G(Y.signal.reason);
          return;
        }
        let J = I6(async () => {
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
          this.#R.add(W);
          let { signal: H } = Y, B, V, U;
          try {
            if (Y.timeout !== void 0) {
              let { signal: A, timeout: _ } = Y, L = new AbortController;
              if (U = setTimeout(() => {
                L.abort(new qX(`Task timed out after ${_}ms (queue has ${this.#H} running, ${this.#G.size} waiting)`));
              }, _), A)
                V = this.#T(A, () => {
                  L.abort(A.reason);
                });
              H = L.signal;
            }
            let D;
            if (H) {
              let A = H, _ = new Promise((L, O) => {
                B = this.#T(A, () => {
                  O(A.reason);
                });
              });
              D = Promise.race([_, (async () => z({ signal: H }))()]);
            } else
              try {
                D = z({ signal: H });
              } catch (A) {
                D = Promise.reject(A);
              }
            let Q = await D;
            $(Q), this.#V("completed", Q);
          } catch (D) {
            G(D), this.#V("error", D);
          } finally {
            clearTimeout(U), B?.(), V?.(), this.#R.delete(W), queueMicrotask(() => {
              this.#s();
            });
          }
        }), N = this.#G.size > 0;
        if (this.#G.enqueue(J, Y), X.reject = G, this.#K.add(X), Y.signal) {
          let { signal: W } = Y;
          X.stopListeningForAbort = this.#T(W, () => {
            if (this.#K.delete(X), this.#G instanceof qz)
              this.#G.remove(J);
            else
              this.#G.remove(Z);
            G(W.reason), this.#F(), this.#V("next");
          });
        }
        if (this.#V("add"), N)
          this.#F();
        else
          this.#v();
      });
    }
    get timeout() {
      return this.#j;
    }
    set timeout(z) {
      SX(z), this.#j = z;
    }
    get concurrency() {
      return this.#P;
    }
    set concurrency(z) {
      CX("concurrency", z), this.#P = z, this.#p();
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
      if (!this.#E)
        return this;
      return this.#E = !1, this.#p(), this;
    }
    pause() {
      this.#E = !0;
    }
    clear() {
      if (this.#G.size === 0)
        return;
      this.#G = new this.#M;
      let z = new DOMException("The queue was cleared", "AbortError");
      for (let Y of this.#K)
        Y.stopListeningForAbort?.(), Y.isCleared = !0, Y.promise?.catch(() => {
          return;
        }), Y.reject(z);
      this.#K.clear(), this.#y(), this.#I(), this.#V("next");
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
      return this.#E;
    }
    get isRateLimited() {
      return this.#q;
    }
    get isSaturated() {
      return this.#G.size > 0 && (this.#H >= this.#P || this.isRateLimited);
    }
    get runningTasks() {
      return Array.from(this.#R, (z) => ({
        ...z,
        timeoutRemaining: z.timeout === void 0 ? void 0 : Math.max(0, z.startTime + z.timeout - Date.now())
      }));
    }
  }

  class qX extends DOMException {
    constructor(z) {
      super(z, "TimeoutError");
    }
  }

  // src/infrastructure/system/dispatch.ts
  var wX = (z) => {
    let Y = new ez({ concurrency: z });
    return {
      async add(X) {
        try {
          await Y.add(X);
        } catch (Z) {
          throw new p("failed", Z);
        }
      }
    };
  };

  // node_modules/robot3/machine.js
  function h(z) {
    return { enumerable: !0, value: z };
  }
  function fX(z) {
    return { enumerable: !0, writable: !0, value: z };
  }
  var Qz = {}, R6 = () => !0, kX = () => ({}), fY = (z) => z, j6 = (z, Y, X, Z) => z.apply(X, Z) && Y.apply(X, Z), hX = (z, Y, X, [Z, $]) => Y.call(X, z.call(X, Z, $), $), fz = (z, Y) => Object.freeze(Object.create(z, Y));
  function wY(z, Y, X) {
    return z.reduce((Z, $) => {
      return function(...G) {
        return X(Z, $, this, G);
      };
    }, Y);
  }
  function bX(z) {
    return fz(this, { fn: h(z) });
  }
  var kY = {}, s9 = bX.bind(kY);
  var yX = {}, i9 = bX.bind(yX);
  function wz(z, Y) {
    return Y.filter((X) => z.isPrototypeOf(X));
  }
  function vX(z, Y, ...X) {
    let Z = wY(wz(yX, X).map((G) => G.fn), R6, j6), $ = wY(wz(kY, X).map((G) => G.fn), fY, hX);
    return fz(this, {
      from: h(z),
      to: h(Y),
      guards: h(Z),
      reducers: h($)
    });
  }
  var gX = {}, mX = {}, pX = vX.bind(gX), a9 = vX.bind(mX, null);
  function dX(z, Y, X) {
    return cX(Y, z, X, this.immediates) || z;
  }
  function T6(z, Y, X, Z) {
    if (Z !== z.current)
      Y.context = this.reducers.call(Y, Y.context, X);
    return this.immediates ? dX.call(this, z, Y, X) : z;
  }
  function x6(z) {
    let Y = /* @__PURE__ */ new Map;
    for (let X of z) {
      if (!Y.has(X.from))
        Y.set(X.from, []);
      Y.get(X.from).push(X);
    }
    return Y;
  }
  var S6 = { enter: fY };
  function lX(...z) {
    let Y = wz(gX, z), X = wz(mX, z), Z = wz(kY, z), $ = {
      final: h(!Y.length && !X.length),
      transitions: h(x6(Y))
    };
    if (X.length)
      $.immediates = h(X), $.enter = h(dX);
    if (Z.length)
      $.reducers = h(wY(Z.map((G) => G.fn), fY, hX)), $.enter = h(T6);
    return fz(S6, $);
  }
  var C6 = {
    get state() {
      return {
        name: this.current,
        value: this.states[this.current]
      };
    }
  };
  function uX(z, Y, X = kX) {
    if (typeof z !== "string")
      X = Y || kX, Y = z, z = Object.keys(Y)[0];
    if (Qz._create)
      Qz._create(z, Y);
    return fz(C6, {
      context: h(X),
      current: h(z),
      states: h(Y)
    });
  }
  function cX(z, Y, X, Z) {
    let { context: $ } = z;
    for (let { to: G, guards: J, reducers: N } of Z)
      if (J($, X)) {
        z.context = N.call(z, $, X);
        let W = Y.original || Y, H = fz(W, {
          current: h(G),
          original: { value: W }
        });
        if (Qz._onEnter)
          Qz._onEnter(Y, G, z.context, $, X);
        let B = H.state.value;
        z.machine = H;
        let V = B.enter(H, z, X, Y.current);
        return z.onChange(z), V;
      }
  }
  function q6(z, Y) {
    let X = Y.type || Y, { machine: Z } = z, { value: $, name: G } = Z.state;
    if ($.transitions.has(X))
      return cX(z, Z, Y, $.transitions.get(X)) || Z;
    else if (Qz._send)
      Qz._send(X, G);
    return Z;
  }
  var w6 = {
    send(z) {
      q6(this, z);
    }
  };
  function nX(z, Y, X, Z) {
    let $ = Object.create(w6, {
      machine: fX(z),
      context: fX(z.context(X, Z)),
      onChange: h(Y)
    });
    return $.send = $.send.bind($), $.machine = $.machine.state.value.enter($.machine, $, Z), $;
  }

  // src/infrastructure/system/machine.ts
  var oX = (z, Y) => {
    let X = Object.fromEntries(Object.entries(Y).map(([$, G]) => [$, lX(...Object.entries(G).map(([J, N]) => pX(J, N)))])), Z = uX(z, X);
    return () => {
      let $ = nX(Z, () => {}), G = !1;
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
  var f6 = Symbol.for("preact-signals");
  function hY() {
    if (!(Zz > 1)) {
      var z, Y = !1;
      (function() {
        var $ = YY;
        YY = void 0;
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
      while (hz !== void 0) {
        var X = hz;
        hz = void 0, zY++;
        while (X !== void 0) {
          var Z = X.u;
          if (X.u = void 0, X.f &= -3, !(8 & X.f) && rX(X))
            try {
              X.c();
            } catch ($) {
              if (!Y)
                z = $, Y = !0;
            }
          X = Z;
        }
      }
      if (zY = 0, Zz--, Y)
        throw z;
    } else
      Zz--;
  }
  var kz, T = void 0;
  function ZY(z) {
    var Y = T, X = kz;
    T = void 0, kz = void 0;
    try {
      return z();
    } finally {
      T = Y, kz = X;
    }
  }
  var hz = void 0, Zz = 0, zY = 0;
  var sX = 0, YY = void 0, XY = 0;
  function iX(z) {
    if (T !== void 0) {
      var Y = z.n;
      if (Y === void 0 || Y.t !== T) {
        if (Y = { i: 0, S: z, p: T.s, n: void 0, t: T, e: void 0, x: void 0, r: Y }, T.s !== void 0)
          T.s.n = Y;
        if (T.s = Y, z.n = Y, 32 & T.f)
          z.S(Y);
        return Y;
      } else if (Y.i === -1) {
        if (Y.i = 0, Y.n !== void 0) {
          if (Y.n.p = Y.p, Y.p !== void 0)
            Y.p.n = Y.n;
          Y.p = T.s, Y.n = void 0, T.s.n = Y, T.s = Y;
        }
        return Y;
      }
    }
  }
  function y(z, Y) {
    this.v = z, this.i = 0, this.n = void 0, this.t = void 0, this.l = 0, this.W = Y == null ? void 0 : Y.watched, this.Z = Y == null ? void 0 : Y.unwatched, this.name = Y == null ? void 0 : Y.name;
  }
  y.prototype.brand = f6;
  y.prototype.h = function() {
    return !0;
  };
  y.prototype.S = function(z) {
    var Y = this, X = this.t;
    if (X !== z && z.e === void 0)
      if (z.x = X, this.t = z, X !== void 0)
        X.e = z;
      else
        ZY(function() {
          var Z;
          (Z = Y.W) == null || Z.call(Y);
        });
  };
  y.prototype.U = function(z) {
    var Y = this;
    if (this.t !== void 0) {
      var { e: X, x: Z } = z;
      if (X !== void 0)
        X.x = Z, z.e = void 0;
      if (Z !== void 0)
        Z.e = X, z.x = void 0;
      if (z === this.t) {
        if (this.t = Z, Z === void 0)
          ZY(function() {
            var $;
            ($ = Y.Z) == null || $.call(Y);
          });
      }
    }
  };
  y.prototype.subscribe = function(z) {
    var Y = this;
    return h6(function() {
      var X = Y.value;
      ZY(function() {
        return z(X);
      });
    }, { name: "sub" });
  };
  y.prototype.valueOf = function() {
    return this.value;
  };
  y.prototype.toString = function() {
    return this.value + "";
  };
  y.prototype.toJSON = function() {
    return this.value;
  };
  y.prototype.peek = function() {
    var z = this;
    return ZY(function() {
      return z.value;
    });
  };
  Object.defineProperty(y.prototype, "value", { get: function() {
    var z = iX(this);
    if (z !== void 0)
      z.i = this.i;
    return this.v;
  }, set: function(z) {
    if (z !== this.v) {
      if (zY > 100)
        throw Error("Cycle detected");
      (function(X) {
        if (Zz !== 0 && zY === 0) {
          if (X.l !== sX)
            X.l = sX, YY = { S: X, v: X.v, i: X.i, o: YY };
        }
      })(this), this.v = z, this.i++, XY++, Zz++;
      try {
        for (var Y = this.t;Y !== void 0; Y = Y.x)
          Y.t.N();
      } finally {
        hY();
      }
    }
  } });
  function aX(z, Y) {
    return new y(z, Y);
  }
  function rX(z) {
    for (var Y = z.s;Y !== void 0; Y = Y.n)
      if (Y.S.i !== Y.i || !Y.S.h() || Y.S.i !== Y.i)
        return !0;
    return !1;
  }
  function tX(z) {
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
  function eX(z) {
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
  function Dz(z, Y) {
    y.call(this, void 0, Y), this.x = z, this.s = void 0, this.g = XY - 1, this.f = 4;
  }
  Dz.prototype = new y;
  Dz.prototype.h = function() {
    if (this.f &= -3, 1 & this.f)
      return !1;
    if ((36 & this.f) == 32)
      return !0;
    if (this.f &= -5, this.g === XY)
      return !0;
    if (this.g = XY, this.f |= 1, this.i > 0 && !rX(this))
      return this.f &= -2, !0;
    var z = T;
    try {
      tX(this), T = this;
      var Y = this.x();
      if (16 & this.f || this.v !== Y || this.i === 0)
        this.v = Y, this.f &= -17, this.i++;
    } catch (X) {
      this.v = X, this.f |= 16, this.i++;
    }
    return T = z, eX(this), this.f &= -2, !0;
  };
  Dz.prototype.S = function(z) {
    if (this.t === void 0) {
      this.f |= 36;
      for (var Y = this.s;Y !== void 0; Y = Y.n)
        Y.S.S(Y);
    }
    y.prototype.S.call(this, z);
  };
  Dz.prototype.U = function(z) {
    if (this.t !== void 0) {
      if (y.prototype.U.call(this, z), this.t === void 0) {
        this.f &= -33;
        for (var Y = this.s;Y !== void 0; Y = Y.n)
          Y.S.U(Y);
      }
    }
  };
  Dz.prototype.N = function() {
    if (!(2 & this.f)) {
      this.f |= 6;
      for (var z = this.t;z !== void 0; z = z.x)
        z.t.N();
    }
  };
  Object.defineProperty(Dz.prototype, "value", { get: function() {
    if (1 & this.f)
      throw Error("Cycle detected");
    var z = iX(this);
    if (this.h(), z !== void 0)
      z.i = this.i;
    if (16 & this.f)
      throw this.v;
    return this.v;
  } });
  function zZ(z) {
    var Y = z.j;
    if (z.j = void 0, typeof Y == "function") {
      Zz++;
      var X = T;
      T = void 0;
      try {
        Y();
      } catch (Z) {
        throw z.x = void 0, z.f &= -2, z.f |= 8, bY(z), Z;
      } finally {
        T = X, hY();
      }
    }
  }
  function bY(z) {
    for (var Y = z.s;Y !== void 0; Y = Y.n)
      Y.S.U(Y);
    z.s = void 0, zZ(z);
  }
  function k6(z) {
    if (T !== this)
      throw Error("Out-of-order effect");
    eX(this), T = z, this.f &= -2;
    try {
      if (8 & this.f)
        bY(this);
    } finally {
      hY();
    }
  }
  function Ez(z, Y) {
    if (this.x = z, this.j = void 0, this.s = void 0, this.u = void 0, this.f = 32, this.name = Y == null ? void 0 : Y.name, kz)
      kz.push(this);
  }
  Ez.prototype.c = function() {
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
  Ez.prototype.S = function() {
    if (1 & this.f)
      throw Error("Cycle detected");
    this.f |= 1, this.f &= -9, zZ(this), tX(this), Zz++;
    var z = T;
    return T = this, k6.bind(this, z);
  };
  Ez.prototype.N = function() {
    if (!(2 & this.f))
      this.f |= 2, this.u = hz, hz = this;
  };
  Ez.prototype.d = function() {
    if (this.x = void 0, this.f |= 8, !(1 & this.f))
      bY(this);
  };
  Ez.prototype.dispose = function() {
    this.d();
  };
  function h6(z, Y) {
    var X = new Ez(z, Y);
    try {
      X.c();
    } catch ($) {
      throw X.d(), $;
    }
    var Z = X.d.bind(X);
    return Z[Symbol.dispose] = Z, Z;
  }

  // src/infrastructure/system/signal_channel.ts
  function YZ() {
    let z = aX(0), Y = /* @__PURE__ */ new Set;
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
  function XZ(z, Y) {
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
  function yY(z, Y) {
    if (typeof Y !== "string" && typeof Y !== "number")
      return null;
    let X = String(Y);
    return /^[1-9]\d*$/.test(X) ? Object.freeze({ type: z, id: X }) : null;
  }
  function j(z) {
    return z.type + ":" + z.id;
  }
  function ZZ(z, Y) {
    let X = !z.catalog || typeof z.catalog === "string" && Y.includes(z.catalog), Z = z.tmdbId === null || z.tmdbId === void 0 ? null : z.tmdbId;
    return yY(z.type, Z ?? (X ? z.catalogId : null));
  }

  // src/application/session/preload_scope.ts
  function $Z(z, Y, X) {
    let Z, $ = 0, G = /* @__PURE__ */ new Set;
    return {
      covers(J) {
        for (let N of G)
          if (N.keys.has(j(J)))
            return !0;
        return !1;
      },
      displayed(J, N) {
        let W = j(J);
        for (let H of G) {
          if (!H.warmed.has(W))
            continue;
          try {
            if (N?.() === "background")
              return;
          } catch {
            return;
          }
          if (H.warmed.delete(W))
            Y.measure?.("backgroundViewed");
        }
      },
      reset() {
        Z = void 0, $ = 0;
        for (let J of G)
          J.close();
      },
      open(J) {
        let N = z.ticket(), W = X.now(), H = Z === void 0 ? 1 / 0 : W - Z.started, B = H >= 0 && H < $, V = { started: W };
        Z = V;
        let U = /* @__PURE__ */ new Set, D = () => G.has(_) && N.valid(), Q = () => {
          if (!G.delete(_))
            return;
          for (let L of U)
            L();
          U.clear(), _.warmed.clear();
        }, A = !1, _ = { keys: J, close: Q, warmed: /* @__PURE__ */ new Set };
        return G.add(_), {
          active: D,
          close: Q,
          fastNavigation: B,
          warmed(L) {
            if (!D())
              return;
            let O = X.now() - W;
            if (!A && Z === V && O > 0)
              $ = O;
            A = !0, _.warmed.add(j(L));
          },
          add(L) {
            if (D())
              U.add(L);
            else
              L();
            return () => U.delete(L);
          }
        };
      }
    };
  }

  // src/application/session/flows.ts
  function GZ(z) {
    let Y = { CLOSE: "disposed" }, X = { RESET: "cancelled", FINISH: "done" };
    return {
      createView: z("new", {
        new: { LOCAL: "local", DELAY: "delay" },
        local: Y,
        delay: { REFUSED: "settled", TIMER: "reading", ...Y },
        reading: { JOIN: "subscribed", RESULT: "settled", ...Y },
        subscribed: { REFUSED: "settled", RESULT: "settled", ...Y },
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
  var Kz = Object.freeze({ expiresAt: 0 });
  function $Y(z) {
    return Number.isFinite(z) ? Object.freeze({ notBefore: z }) : null;
  }
  function vY(z) {
    return z.expiresAt === Kz.expiresAt;
  }
  function gY(z, Y) {
    return z.expiresAt > Y;
  }
  function JZ(z, Y) {
    return z !== null && z.notBefore > Y;
  }

  // src/domain/value_objects/rating_source.ts
  var b = Object.freeze(["imdb", "kp"]);

  // src/domain/value_objects/ratings.ts
  function S(z) {
    return c(z);
  }
  function c(z) {
    return Object.freeze(Object.fromEntries(b.map((Y) => [Y, z(Y)])));
  }
  var t = S(() => null);
  function mY(z, Y) {
    return Y.every((X) => z[X] !== null);
  }
  function $z(z) {
    return b.every((Y) => z[Y] === null);
  }
  function NZ(z, Y) {
    return mY(z, b.filter((X) => Y[X]));
  }
  function Lz(z, Y) {
    return c((X) => Y[X] ? z[X] : null);
  }

  // src/domain/value_objects/ratings_policy.ts
  var pY = 86400000, b6 = Object.freeze({
    completeWith: b,
    completeLookupMs: 7 * pY,
    incompleteLookupMs: pY,
    cardSeedMs: 7 * pY,
    failedLookupBackoffMs: 300000
  });
  function WZ(z) {
    return Object.freeze({ ...b6, completeWith: Object.freeze([...z]) });
  }
  function HZ(z, Y) {
    return z.completeWith.every((X) => Y.includes(X));
  }
  function dY(z, Y) {
    return mY(Y, z.completeWith);
  }
  function BZ(z, Y, X) {
    return bz(X + (dY(z, Y) ? z.completeLookupMs : z.incompleteLookupMs)) ?? Kz;
  }
  function VZ(z, Y) {
    return bz(Y + z.cardSeedMs) ?? Kz;
  }
  function UZ(z, Y) {
    return $Y(Y + z.failedLookupBackoffMs);
  }

  // src/domain/value_objects/source_selection.ts
  function AZ(z) {
    return b.some((Y) => z[Y]);
  }

  // src/application/dto/poster_query.ts
  function Oz(z) {
    return z.media !== null && AZ(z.selection);
  }
  function GY(z, Y, X) {
    if (!X || !z.media || !Y?.media || j(z.media) !== j(Y.media))
      return z;
    let Z = S(($) => X[$] && Y.card[$] === z.card[$] ? null : z.card[$]);
    return { ...z, card: Z };
  }

  // src/application/mappers/contract_sources.ts
  var QZ = Object.freeze(["imdb", "kp"]);

  // src/application/mappers/displayed_ratings_mapper.ts
  function lY(z, Y = null) {
    return Object.fromEntries(QZ.map((X) => [X, z[X] ?? Y?.[X] ?? null]));
  }

  // src/domain/value_objects/score.ts
  function e(z) {
    if (typeof z !== "number" && typeof z !== "string")
      return null;
    let Y = String(z).trim().replace(",", ".");
    if (!/^\d+(?:\.\d+)?$/.test(Y))
      return null;
    let X = Number(Y);
    return X >= 1 && X <= 10 ? X.toFixed(1) : null;
  }

  // src/application/mappers/poster_query_mapper.ts
  function JY(z, Y, X) {
    return {
      media: z && ZZ({ type: z.type, tmdbId: z.tmdbId, catalogId: z.catalogId, catalog: z.catalog }, X),
      card: S((Z) => e(z?.[Z])),
      selection: { imdb: Y.imdb, kp: Y.kp },
      enrich: Y.enrich
    };
  }
  function DZ(z, Y) {
    if (z?.catalog && !Y.includes(z.catalog))
      return null;
    return e(z?.voteAverage);
  }
  function EZ(z, Y) {
    if (!z?.inline)
      return null;
    return Lz(S((X) => e(z.inline?.[X])), Y.selection);
  }
  function KZ(z, Y, X) {
    return JSON.stringify([
      z.media && j(z.media),
      ...b.map((Z) => [z.card[Z], z.selection[Z]]),
      z.enrich,
      Y,
      X
    ]);
  }

  // src/application/facade/poster_ratings_service.ts
  function y6(z) {
    return {
      get pending() {
        return z.pending;
      },
      redraw: () => z.redraw(),
      dispose: () => z.dispose()
    };
  }
  function LZ(z, Y, X, Z) {
    return {
      prepare($, G, J) {
        let N = JY($, G, Z.tmdbCatalogs), W = DZ($, Z.tmdbCatalogs), H = EZ($, N), B = z(N, J ? JY(J, G, Z.tmdbCatalogs) : void 0);
        return {
          observation: Oz(N) ? $ : J ?? null,
          tmdb: W,
          signature: KZ(N, W, H),
          preview: () => lY(B.preview(), H),
          refreshes: B.refreshes,
          keeps: (V) => B.keeps(V),
          start: (V) => y6(B.start({
            show: (U) => V.show(lY(U, H)),
            isCurrent: () => V.isCurrent(),
            priority: () => V.priority?.() ?? "visible"
          }))
        };
      },
      preload($, G, J) {
        let N = (W) => JY(W, G, Z.tmdbCatalogs);
        return X($.map(N), J?.map(N));
      },
      clear: Y
    };
  }

  // src/application/session/cache_epoch.ts
  function OZ() {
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
  function _Z() {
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
  function FZ(z) {
    let Y = /* @__PURE__ */ new Map;
    return {
      hold(X) {
        let Z = j(X), $ = Y.get(Z) ?? /* @__PURE__ */ new Set;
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
  function NY(z) {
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
  var v6 = 6;
  function PZ() {
    let z = 0;
    return {
      next(Y) {
        let X, Z, $ = -1;
        for (let G of Y) {
          if (G.running)
            continue;
          X ??= G;
          let J = NY(G);
          if (J > $)
            $ = J, Z = G;
          if ($ === 2 || z >= v6)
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
  var yz = 2;
  function g6(z, Y, X) {
    let Z = X(), $;
    return {
      id: z,
      attempt: { id: z, sequence: Y },
      listeners: /* @__PURE__ */ new Map,
      claimed: !1,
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
  function IZ(z, Y, X) {
    let Z = /* @__PURE__ */ new Map, $ = PZ(), G = 0, J = X(yz), N = 0;
    function W() {
      if (N > yz)
        return;
      N++;
      let B = G;
      J.add(async () => {
        let V = $.next(Z.values());
        if (!V)
          return;
        V.flow.send("START"), await new Promise((U) => {
          V.release = U, V.resume();
        });
      }).catch(() => {
        let V = [...Z.values()].find((U) => !U.running && U.attempt.sequence <= B);
        if (V)
          H(V);
        z.report({ code: "ratings_lookup.failed" });
      }).finally(() => {
        if (N--, N < yz && [...Z.values()].some((V) => !V.running))
          W();
      });
    }
    function H(B) {
      if (Z.get(B.id) === B)
        Z.delete(B.id);
      B.flow.send("RESET"), B.flow.stop(), B.listeners.clear(), B.resume();
    }
    return {
      current: (B) => Z.get(B),
      reserve(B, V) {
        let U = Z.get(B), D = U ?? g6(B, ++G, Y), Q = {};
        if (U)
          D.flow.send("RETURN"), z.measure?.("joined");
        if (Z.set(B, D), D.listeners.set(Q, () => {
          try {
            return V();
          } catch {
            return z.report({ code: "view.failed" }), D.listeners.set(Q, () => "background"), "background";
          }
        }), !U)
          W();
        return { entry: Q, task: D };
      },
      discard: H,
      preferDetail(B, V) {
        if (B.running || NY(B) !== 2)
          return;
        let U = [...Z.values()].filter((Q) => Q.running);
        if (U.length < yz || U.some((Q) => Q.flow.state() === "yielding"))
          return;
        let D = U.find((Q) => !Q.yielded && Q.flow.state() === "interruptible" && Q.interrupt && !V(Q.id) && NY(Q) === 0);
        if (!D?.interrupt)
          return;
        D.yielded = !0, D.flow.send("YIELD"), z.measure?.("preempted"), D.interrupt();
      },
      requeue(B) {
        B.interrupt = void 0, B.flow.send("REQUEUE"), B.release?.(), B.release = void 0, W();
      },
      finish(B) {
        if (Z.get(B.id) === B)
          Z.delete(B.id);
        if (!B.discarded)
          B.flow.send("FINISH"), B.flow.stop();
        B.release?.(), B.release = void 0;
      },
      clear() {
        $.reset();
        for (let B of Z.values())
          H(B);
      }
    };
  }

  // src/application/session/listener_delivery.ts
  async function Gz(z, Y, X) {
    try {
      await z(Y);
    } catch {
      X.report({ code: "view.failed" });
    }
  }

  // src/application/session/refresh_queue.ts
  function MZ(z, Y, X, Z, $) {
    let G = IZ(Y, Z, $), J = FZ(N);
    function N(H) {
      let B = G.current(H);
      if (!B || B.listeners.size || J.has(H))
        return;
      if (!B.running) {
        G.discard(B), X.cancel(B.attempt);
        return;
      }
      B.flow.send("LEAVE"), Promise.resolve().then(() => {
        if (G.current(H) !== B || B.listeners.size || J.has(H) || !B.interrupt || B.flow.state() !== "grace")
          return;
        G.discard(B), X.cancel(B.attempt);
      });
    }
    function W(H, B, V, U = () => "visible", D) {
      let Q = j(H), A = z.ticket(), _ = G.reserve(Q, U), L = _.entry, O = _.task;
      if (!O.running)
        Promise.resolve().then(() => G.preferDetail(O, J.has));
      let E = () => A.valid() && G.current(Q) === O, F = () => E() && (O.listeners.size > 0 || J.has(Q)), P = X.run(O.attempt, async (v) => {
        O.claimed = !0;
        let x = () => V(F, (g) => {
          if (!F()) {
            if (E())
              G.discard(O);
            return g(), () => {};
          }
          return O.interrupt = g, O.flow.send("ARM"), () => {
            if (O.interrupt === g) {
              if (O.interrupt = void 0, !O.discarded)
                O.flow.send("DISARM");
            }
          };
        });
        try {
          v(() => O.interrupt?.());
          for (;; ) {
            if (!O.running)
              await O.wait();
            if (!E())
              throw new p("cancelled");
            let g = await x();
            if (O.flow.state() !== "yielding" || !F())
              return g;
            G.requeue(O);
          }
        } catch (g) {
          if (E())
            Y.report({ code: "ratings_lookup.failed" });
          throw g;
        } finally {
          G.finish(O);
        }
      }), M = !0;
      P.then((v) => {
        if (M && A.valid() && !O.discarded)
          Gz(B, v, Y);
      }, () => {
        if (E()) {
          if (!O.claimed)
            G.discard(O), G.finish(O);
          Y.report({ code: "ratings_lookup.failed" });
        }
        if (M && A.valid() && D)
          Gz(D, void 0, Y);
      }).finally(q);
      function q() {
        if (!M)
          return;
        if (M = !1, O.listeners.delete(L), G.current(Q) === O)
          N(Q);
      }
      return q;
    }
    return {
      subscribe: W,
      hold: J.hold,
      joinRunning(H, B, V) {
        if (!G.current(j(H))?.running)
          return;
        return W(H, B, async () => {
          throw new p("failed");
        }, V);
      },
      clear() {
        J.clear(), G.clear(), X.clear();
      }
    };
  }

  // src/application/session/title_memory.ts
  function RZ(z, Y = 1000) {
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
  function uY(z, Y) {
    return b.some((X) => Y[X] !== null && Y[X] !== z?.[X]);
  }
  function WY(z, Y, X) {
    return S((Z) => {
      let $ = X[Z];
      return $ !== null && $ !== Y?.[Z] ? $ : z[Z];
    });
  }
  function cY(z, Y) {
    return S((X) => Y[X] ?? z?.[X] ?? null);
  }

  // src/domain/value_objects/rating_changes.ts
  function jZ(z, Y, X) {
    return c((Z) => X[Z] === null || X[Z] === Y?.[Z] ? z[Z] : { revised: z[Z] !== null });
  }
  function TZ(z, Y, X, Z) {
    return c(($) => {
      let G = Y[$];
      if (!G || Z?.[$] != null)
        return z?.[$] ?? null;
      return { score: G, atStart: X[$] };
    });
  }
  function xZ(z, Y, X) {
    let { card: Z, lookup: $ } = X, G = Z ? WY(z, Y, Z) : z, J = c((W) => {
      let H = X.live[W];
      return H?.revised || Z?.[W] !== Y?.[W] ? H : null;
    }), N = S((W) => {
      let H = $?.[W];
      if (H && (!J[W] || J[W] === H.atStart))
        return H.score;
      return (J[W]?.revised ? Z?.[W] : null) ?? G[W];
    });
    return { live: J, ratings: N };
  }
  function SZ(z, Y, X, Z) {
    return S(($) => {
      if (Z?.[$] != null || Y[$] && Y[$] !== X[$])
        return null;
      return z[$];
    });
  }

  // src/domain/entities/rated_title.ts
  class zz {
    state;
    live = c(() => null);
    lookupScores = null;
    constructor(z) {
      this.state = z;
    }
    static unseen(z) {
      return new zz({ key: z, ratings: t, freshness: Kz, retry: null, partialCard: !1, lastCard: null, coverage: [] });
    }
    static restore(z) {
      return new zz(z);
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
      return WY(this.state.ratings, this.state.lastCard, z);
    }
    isCurrent(z, Y) {
      return gY(this.state.freshness, z) && HZ(Y, this.state.coverage);
    }
    lookupVerdict(z, Y) {
      if (JZ(this.state.retry, z))
        return "backoff";
      return !this.state.partialCard && this.isCurrent(z, Y) ? "fresh" : "due";
    }
    satisfies(z, Y, X, Z) {
      if (!this.isCurrent(X, Z) || uY(this.state.lastCard, z))
        return !1;
      return !this.state.partialCard || NZ(this.state.ratings, Y);
    }
    beginLookup() {
      return { live: this.live, card: this.state.lastCard, partialCard: this.state.partialCard, freshness: this.state.freshness };
    }
    observeCard(z, Y, X) {
      if (!uY(this.state.lastCard, z))
        return !1;
      let Z = this.withCard(z);
      this.live = jZ(this.live, this.state.lastCard, z);
      let $ = vY(this.state.freshness) && $z(this.state.ratings);
      return this.state = {
        ...this.state,
        ratings: Z,
        lastCard: cY(this.state.lastCard, z),
        freshness: $ ? VZ(X, Y) : this.state.freshness,
        coverage: $ ? X.completeWith : this.state.coverage,
        partialCard: ($ || this.state.partialCard) && !dY(X, Z)
      }, !0;
    }
    completeLookup(z, Y, X, Z) {
      let $ = Y.partialCard && gY(Y.freshness, X), { ratings: G, lastCard: J } = this.state, N = $ ? Y.card : null, W = SZ(z, this.live, Y.live, N);
      this.state = {
        key: this.state.key,
        ratings: S((H) => W[H] ?? G[H] ?? J?.[H] ?? null),
        freshness: BZ(Z, z, X),
        retry: null,
        partialCard: !1,
        lastCard: J,
        coverage: Z.completeWith
      }, this.lookupScores = TZ(this.lookupScores, z, Y.live, N);
    }
    changes() {
      let { lastCard: z, freshness: Y, coverage: X, retry: Z } = this.state;
      if (!z && !this.lookupScores && !Z)
        return null;
      return { live: this.live, card: z, lookup: this.lookupScores, freshness: Y, coverage: X, retry: Z };
    }
    reconcile(z) {
      let Y = this.state, { card: X, lookup: Z } = z, { live: $, ratings: G } = xZ(Y.ratings, Y.lastCard, z);
      this.live = $;
      let J = vY(Y.freshness) && $z(Y.ratings) && !!X, N = Z || J ? z.coverage : Y.coverage;
      this.state = {
        ...Y,
        ratings: G,
        coverage: N,
        freshness: Z || J ? z.freshness : Y.freshness,
        retry: Z ? z.retry : z.retry ?? Y.retry,
        lastCard: X ? cY(Y.lastCard, X) : Y.lastCard,
        partialCard: !Z && (J || Y.partialCard) && N.some((W) => G[W] === null)
      };
    }
    failLookup(z, Y) {
      this.state = { ...this.state, retry: UZ(Y, z) };
    }
  }

  // src/application/ports/errors/port_error.ts
  class Jz extends Error {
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
  class R extends Jz {
    port = "ratings_source";
    name = "RatingsSourceError";
  }

  // src/application/session/diagnostic_events.ts
  function vz(z, Y) {
    if (!(z instanceof Jz))
      return { code: Y };
    if (z instanceof R)
      return { code: z.code() };
    let X = z.reason instanceof Error ? z.reason.message : void 0;
    return X ? { code: z.code(), detail: X } : { code: z.code() };
  }

  // src/application/session/title_recovery.ts
  function CZ(z) {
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
  function m6(z, Y) {
    let X = z(), Z = /* @__PURE__ */ new Set, $ = [], G = !1;
    return {
      listen(J) {
        let N = X.listen((W) => {
          Gz(J, W, Y);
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
  function qZ(z, Y, X) {
    let Z = /* @__PURE__ */ new Map;
    return {
      hold($, G) {
        let J = j($), N = z.hold(J);
        if (!G)
          return N;
        let W = Z.get(J) ?? m6(X, Y);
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
  var p6 = Object.freeze({ status: "unavailable" });
  function wZ(z) {
    let { repository: Y, epoch: X, memory: Z, unreadable: $, order: G, diagnostics: J } = z, N = qZ(Z, J, z.openChannel), { reads: W } = z, H = CZ($), B = (Q) => Z.get(j(Q));
    function V(Q) {
      let A = j(Q.key);
      if (Z.put(A, Q), H.canSave(A, Q))
        W.cancel(A), G.write(A, () => Y.save(Q)).catch((_) => J.report(vz(_, "ratings_storage.failed")));
      N.publish(A, Q.ratings);
    }
    function U(Q) {
      let A = j(Q), _ = B(Q);
      if (_ && !H.needsRead(A, _))
        return Promise.resolve(_);
      let L = X.ticket();
      return W.run(A, async (O) => {
        let E = !1;
        if (O(() => {
          E = !0;
        }), await G.readable(A), E || !L.valid())
          return null;
        J.measure?.("diskReads");
        let F = await Y.find(Q).catch(() => p6);
        if (E || !L.valid())
          return null;
        if (F.status === "unavailable") {
          if ($.mark(A))
            J.report({ code: "ratings_storage.read_unavailable" });
          return null;
        }
        if (F.status === "found")
          J.measure?.("diskHits");
        let P = F.status === "found" ? F.title : zz.unseen(Q);
        return H.recovered(A, P, B(Q) ?? _), Z.put(A, P), P;
      }).catch((O) => {
        if (!(O instanceof p && O.kind === "cancelled") && $.mark(A))
          J.report({ code: "ratings_storage.read_unavailable" });
        return L.valid() ? B(Q) ?? null : null;
      });
    }
    async function D(Q) {
      let A = X.ticket(), _ = await U(Q), L = B(Q) ?? _;
      if (L)
        return L;
      let O = zz.unseen(Q);
      if (H.protect(O), A.valid())
        Z.put(j(Q), O);
      return O;
    }
    return {
      peek: B,
      current: B,
      load: U,
      acquire: D,
      save: V,
      needsRecovery: (Q) => H.needsRead(j(Q), B(Q)),
      finishRecovery(Q) {
        let A = H.finish(Q);
        if (A === "merged")
          V(Q);
        else if (A === "restored")
          N.publish(j(Q.key), Q.ratings);
      },
      hold: N.hold,
      clear() {
        return Z.clear(), W.clear(), N.clear(), $.clear(), G.reset(() => Y.clear());
      }
    };
  }

  // src/application/session/unreadable_titles.ts
  function fZ(z = 1000) {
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
  function kZ(z, Y, X, Z) {
    return () => {
      return z.advance(), Z(), Y.clear(), X.clear();
    };
  }

  // src/application/use_cases/ratings/prefetch_window.ts
  function hZ(z, Y, X) {
    let Z = 0, $ = 0, G = 0, J = 0, N = !1, W = [];
    return {
      next() {
        if ($ < 8 && J < W.length)
          return W[J++];
        while (Z < z.length) {
          let H = z[Z++];
          if ($ < 8 || X(H))
            return H;
          if (++G === 4 || Z === z.length)
            return G = 0, Y.measure?.("prefetchProbes"), H;
          W.push(H), Y.measure?.("deferred");
        }
      },
      feedback(H) {
        if (Y.measure?.("backgroundSamples"), H)
          N = !0, Y.measure?.("backgroundUseful"), $ = G = 0;
        else
          $++;
      },
      start(H, B, V) {
        let U = V ? 2 : 4, D = async () => {
          while (B()) {
            let Q = this.next();
            if (!Q)
              return;
            try {
              await H(Q);
            } catch {
              Y.report({ code: "ratings_lookup.failed" });
            }
            if (N && U < 4 && B()) {
              let A = 4 - U;
              U = 4;
              for (let _ = 0;_ < A; _++)
                D();
            }
          }
        };
        for (let Q = 0;Q < U; Q++)
          D();
      }
    };
  }

  // src/application/dto/title_ratings.ts
  function HY(z, Y) {
    return b.every((X) => z[X] === Y[X]);
  }
  function d(z) {
    return c((Y) => z[Y]);
  }
  function Nz(z, Y) {
    return Lz(z, Y);
  }

  // src/application/use_cases/ratings/preload_ratings.ts
  function bZ(z) {
    let Y = /* @__PURE__ */ new Map;
    for (let X of z) {
      if (!Oz(X))
        continue;
      let Z = j(X.media), $ = Y.get(Z);
      Y.set(Z, $ ? {
        ...$,
        card: S((G) => $.card[G] ?? X.card[G])
      } : X);
    }
    return Y;
  }
  function yZ(z, Y, X, Z, $, G, J) {
    return (N, W) => {
      let H = W && bZ(W), B = bZ(N), V = /* @__PURE__ */ new Set, U = Z.open(V), D = [];
      for (let [A, _] of B) {
        let { media: L, enrich: O, selection: E } = _, F = z.peek(L), P = GY(_, H?.get(A), F?.ratings).card;
        if (F?.satisfies(P, E, $.now(), G) && !z.needsRecovery(L))
          continue;
        let M = O && X.joinRunning?.(L, () => {}, () => "background");
        if (M)
          U.add(M);
        V.add(A), D.push({ ..._, card: P, enrich: O && !M, initial: F?.ratings });
      }
      let Q = hZ(D, J, (A) => !A.enrich || !$z(A.card));
      return Q.start(async ({ media: A, card: _, enrich: L, selection: O, initial: E }) => {
        V.delete(j(A));
        let F = z.peek(A)?.ratings, P = F === E ? _ : S((q) => F?.[q] && F[q] !== E?.[q] ? null : _[q]), M = await Y(A, P);
        if (!U.active() || !L || z.peek(A)?.satisfies(P, O, $.now(), G))
          return;
        await new Promise((q) => {
          let v = () => {
            g(), q();
          }, x = X(A, (dz) => {
            if (v(), U.active() && z.peek(A)?.lookupVerdict($.now(), G) === "fresh") {
              let Yz = !HY(Nz(M, O), Nz(dz, O));
              if (Q.feedback(Yz), Yz)
                U.warmed(A);
            }
          }, () => "background", v), g = U.add(() => {
            x(), q();
          });
        });
      }, U.active, U.fastNavigation), U.close;
    };
  }

  // src/application/use_cases/ratings/observe_card.ts
  function vZ(z, Y, X, Z) {
    return async ($, G) => {
      let J = Y.ticket(), N = await z.acquire($);
      if (!J.valid())
        return d(t);
      let W = z.current($) ?? N;
      if (W.observeCard(G, X.now(), Z))
        z.save(W);
      else
        z.finishRecovery(W);
      return d(W.ratings);
    };
  }

  // src/application/use_cases/ratings/refresh_title_ratings.ts
  function gZ(z) {
    let { titles: Y, source: X, epoch: Z, clock: $, policy: G, diagnostics: J } = z;
    function N(U, D, Q) {
      return J.report(vz(Q, D)), U.failLookup($.now(), G), Y.save(U), d(U.ratings);
    }
    async function W(U, D, Q) {
      let A = Z.ticket(), _ = Y.current(U) ?? await Y.acquire(U);
      if (!A.valid() || _.lookupVerdict($.now(), G) !== "due" || !D())
        return d(_.ratings);
      let L = _.beginLookup(), O = !1, E = Q && ((M) => Q(() => {
        O = !0, J.measure?.("cancelled"), M();
      })), F;
      try {
        F = { scores: await X.fetch(U, E) };
      } catch (M) {
        F = { error: M };
      }
      if (O || !A.valid())
        return d(_.ratings);
      let P = Y.current(U) ?? _;
      if ("error" in F) {
        let M = F.error;
        if (M instanceof R && (M.kind === "cancelled" || M.kind === "rate_limited"))
          return d(P.ratings);
        if (!D())
          return J.report(vz(M, "ratings_source.failed")), d(P.ratings);
        return N(P, "ratings_source.failed", M);
      }
      try {
        J.measure?.($z(F.scores) ? "emptyResponses" : "withScores"), P.completeLookup(F.scores, L, $.now(), G);
      } catch (M) {
        return N(P, "ratings_lookup.failed", M);
      }
      return Y.save(P), d(P.ratings);
    }
    let H = (U, D, Q, A) => {
      let _ = $.now();
      return z.queue.subscribe(U, D, (L, O) => {
        return J.measure?.("queueMs", $.now() - _), J.measure?.("queueSamples"), W(U, L, O);
      }, Q, A);
    }, { joinRunning: B, hold: V } = z.queue;
    return Object.assign(H, { joinRunning: B, hold: V });
  }

  // src/application/use_cases/ratings/show_poster_ratings.ts
  function mZ(z) {
    return (Y) => {
      let X = Y.media && z.peek(Y.media);
      return d(Lz(X ? X.withCard(Y.card) : Y.card, Y.selection));
    };
  }

  // src/application/session/interest.ts
  function pZ() {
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
  var d6 = 300;
  function dZ(z) {
    let { titles: Y, epoch: X, clock: Z, scheduler: $, diagnostics: G } = z;
    function J(N) {
      return Y.peek(N.media)?.satisfies(N.card, N.selection, Z.now(), z.policy) === !0;
    }
    return (N, W) => {
      let H = W && N.media ? Y.peek(N.media)?.ratings : void 0, B = GY(N, W, H), V = Oz(B) ? B : null, U = !!V && Y.needsRecovery(V.media), D = V && (U || !J(V)) ? V : null, Q = D !== null && B.enrich, A = X.ticket();
      return {
        preview: () => z.show(B),
        refreshes: Q,
        keeps: (_) => _.pending || !Q || !!V && J({ ...V, card: t }),
        start(_) {
          let L = z.createView();
          if (V)
            G.measure?.(D ? "trackedTitles" : "memoryHits");
          let O = Z.now();
          L.send(Q ? "DELAY" : "LOCAL");
          let E = pZ();
          E.add(() => {
            L.send("CLOSE"), L.stop();
          });
          let F = (w, i) => Gz(w, i, G), P, M;
          function q(w) {
            if (O >= 0 && Object.values(w).some(Boolean))
              G.measure?.("firstScoreMs", Z.now() - O), G.measure?.("firstScoreSamples"), O = -1;
            M = w;
            let i = _.show(w);
            if (V && Object.values(w).some(Boolean))
              z.displayed?.(V.media, _.priority);
            return i;
          }
          function v() {
            if (!A.valid() || !E.active)
              return !1;
            try {
              if (_.isCurrent())
                return !0;
            } catch {
              G.report({ code: "view.failed" });
            }
            return E.cancel(), !1;
          }
          function x(w) {
            if (!v())
              return;
            let i = P ?? w;
            if (!P || !M || !HY(i, M))
              return q(i);
          }
          let g;
          function dz(w = !1) {
            if (!D)
              return;
            g = z.observe(D.media, w ? t : D.card), g.then((i) => A.valid() ? F(x, Nz(i, D.selection)) : void 0);
          }
          let Yz = {
            get pending() {
              return A.valid() && ["delay", "reading", "subscribed"].includes(L.state());
            },
            redraw() {
              if (!A.valid() || !E.active)
                return;
              if (g && D && Y.needsRecovery(D.media))
                dz(!0);
              F(q, P ?? z.show(B));
            },
            dispose() {
              E.cancel();
            }
          };
          if (B.media && A.valid())
            E.add(Y.hold(B.media, (w) => {
              return P = Nz(w, B.selection), x(P);
            }));
          if (Yz.redraw(), !D || !A.valid())
            return Yz;
          let { media: FY, selection: o0 } = D;
          if (dz(), !Q)
            return Yz;
          let WX = (w) => {
            return L.send("RESULT"), x(Nz(w, o0));
          }, lz = z.refresh.hold?.(FY);
          if (lz)
            E.add(lz);
          let s0 = () => {
            if (!v())
              return;
            L.send("TIMER"), g?.then(() => {
              if (!v())
                return;
              let w = !1;
              if (z.covers?.(FY))
                try {
                  w = _.priority?.() === "background";
                } catch {
                  G.report({ code: "view.failed" });
                }
              if (J(D) || w)
                F(WX, z.show({ ...B, card: t }));
              else if (L.send("JOIN"), L.state() === "subscribed")
                E.add(z.refresh(FY, WX, _.priority, () => L.send("REFUSED")));
            }).finally(lz);
          };
          try {
            E.add($.after(d6, s0));
          } catch {
            lz?.(), L.send("REFUSED"), G.report({ code: "ratings_lookup.failed" });
          }
          return Yz;
        }
      };
    };
  }

  // src/application/composition/compose_poster_ratings.ts
  function l6(z) {
    let { repository: Y, source: X, clock: Z, scheduler: $, diagnostics: G } = z, J = WZ(X.provides), N = OZ(), W = wZ({
      repository: Y,
      epoch: N,
      diagnostics: G,
      openChannel: z.openChannel,
      reads: z.queries.requests(),
      memory: RZ(z.queries.records()),
      unreadable: fZ(),
      order: _Z()
    }), { createView: H, createJob: B } = GZ(z.lifecycle), V = MZ(N, G, z.queries.requests(), B, z.dispatch), U = vZ(W, N, Z, J), D = gZ({ titles: W, queue: V, source: X, epoch: N, clock: Z, policy: J, diagnostics: G }), Q = mZ(W), A = $Z(N, G, Z), _ = dZ({
      covers: A.covers,
      displayed: A.displayed,
      createView: H,
      titles: W,
      epoch: N,
      clock: Z,
      policy: J,
      scheduler: $,
      diagnostics: G,
      show: Q,
      observe: U,
      refresh: D
    }), L = kZ(N, V, W, A.reset), O = yZ(W, U, D, A, Z, J, G);
    return { service: LZ(_, L, O, { tmdbCatalogs: z.tmdbCatalogs }), titles: W, observe: U, refresh: D, show: Q, clear: L };
  }
  function lZ(z) {
    return l6(z).service;
  }

  // src/infrastructure/external/cub/cancellation.ts
  function gz(z, Y) {
    let X = !1, Z;
    function $() {
      X = !0;
      let G = Z;
      Z = void 0;
      try {
        G?.();
      } catch {}
    }
    return {
      release: $,
      attach() {
        try {
          Z = z?.(Y);
        } catch {
          throw new R("cancelled");
        }
        if (X)
          $();
      }
    };
  }
  function uZ(z) {
    if (!z)
      return;
    let Y = !1, X = gz(z, () => {
      Y = !0;
    });
    if (X.attach(), X.release(), Y)
      throw new R("cancelled");
  }

  // src/infrastructure/external/cub/cub_transport.ts
  var _z = 6000;

  class Fz extends Error {
  }

  // src/infrastructure/external/cub/retry_after.ts
  class Wz extends R {
    waitMs;
    constructor(z) {
      super("rate_limited");
      this.waitMs = z;
    }
  }
  function u6(z, Y) {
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
  function BY(z, Y) {
    if (z !== 429)
      return new R("transport");
    try {
      return new Wz(u6(Y(), Date.now()));
    } catch {
      return new Wz(void 0);
    }
  }

  // node_modules/limiter/dist/esm/RequestQueue.js
  class mz {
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
  function Hz() {
    return performance.now();
  }
  function VY(z) {
    return new Promise((Y) => setTimeout(Y, Math.min(2147483647, Math.max(1, Math.ceil(z)))));
  }

  // node_modules/limiter/dist/esm/TokenBucket.js
  class Pz {
    requests = new mz;
    bucketSize;
    tokensPerInterval;
    interval;
    parentBucket;
    content;
    lastDrip;
    constructor({ bucketSize: z, tokensPerInterval: Y, interval: X, parentBucket: Z }) {
      if (o(z, "bucketSize"), o(Y, "tokensPerInterval"), this.bucketSize = z, this.tokensPerInterval = Y, typeof X === "string")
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
      this.parentBucket = Z, this.content = 0, this.lastDrip = Hz();
    }
    async removeTokens(z) {
      return o(z, "count"), this.getWaitTime(z), this.requests.run(async () => {
        while (!0) {
          if (this.tryRemoveTokens(z))
            return this.remainingTokens();
          await VY(Math.max(1, this.getWaitTime(z)));
        }
      });
    }
    getWaitTime(z) {
      o(z, "count");
      let Y = 0;
      for (let X of nY(this)) {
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
      for (let Y of nY(this))
        z = Math.min(z, Y.content);
      return z;
    }
    tryRemoveTokens(z) {
      if (o(z, "count"), this.bucketSize === 0)
        return !0;
      if (!this.parentBucket) {
        if (z > this.bucketSize)
          return !1;
        if (this.drip(), z > this.content)
          return !1;
        return this.content -= z, !0;
      }
      let Y = nY(this);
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
      let z = Hz(), Y = Math.max(z - this.lastDrip, 0);
      this.lastDrip = z;
      let X = this.tokensPerInterval / this.interval, Z = Number.isFinite(X) ? Y * X : Y * this.tokensPerInterval / this.interval, $ = this.content;
      return this.content = Math.min(this.content + Z, this.bucketSize), Math.floor(this.content) > Math.floor($);
    }
  }
  function o(z, Y) {
    if (!Number.isFinite(z) || z < 0 || z > Number.MAX_SAFE_INTEGER)
      throw RangeError(`${Y} must be a finite non-negative number no greater than Number.MAX_SAFE_INTEGER`);
  }
  function nY(z) {
    let Y = [], X = /* @__PURE__ */ new Set;
    for (let Z = z;Z && Z.bucketSize !== 0; Z = Z.parentBucket) {
      if (X.has(Z))
        throw Error("Circular parentBucket hierarchy");
      X.add(Z), Y.push(Z);
    }
    return Y;
  }

  // node_modules/limiter/dist/esm/RateLimiter.js
  class cZ {
    requests = new mz;
    tokenBucket;
    curIntervalStart;
    tokensThisInterval;
    fireImmediately;
    constructor({ tokensPerInterval: z, interval: Y, fireImmediately: X }) {
      this.tokenBucket = new Pz({
        bucketSize: z,
        tokensPerInterval: z,
        interval: Y
      }), this.tokenBucket.content = z, this.curIntervalStart = Hz(), this.tokensThisInterval = 0, this.fireImmediately = X ?? !1;
    }
    async removeTokens(z) {
      if (o(z, "count"), z > this.tokenBucket.bucketSize)
        throw RangeError(`Requested tokens ${z} exceeds maximum tokens per interval ${this.tokenBucket.bucketSize}`);
      if (this.fireImmediately)
        return this.tryRemoveTokens(z) ? this.tokenBucket.content : -1;
      return this.requests.run(async () => {
        while (!0) {
          if (this.tryRemoveTokens(z))
            return this.tokenBucket.content;
          await VY(this.getWaitTime(z));
        }
      });
    }
    tryRemoveTokens(z) {
      if (o(z, "count"), z > this.tokenBucket.bucketSize)
        return !1;
      let Y = Hz();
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
      if (o(z, "count"), z > this.tokenBucket.bucketSize)
        throw RangeError(`Requested tokens ${z} exceeds maximum tokens per interval ${this.tokenBucket.bucketSize}`);
      let Y = this.tokenBucket.getWaitTime(z), X = Hz(), $ = X >= this.curIntervalStart && X - this.curIntervalStart < this.tokenBucket.interval && z > this.tokenBucket.tokensPerInterval - this.tokensThisInterval ? this.curIntervalStart + this.tokenBucket.interval - X : 0;
      return Math.max(0, Math.ceil($), Y);
    }
    getTokensRemaining() {
      return this.tokenBucket.drip(), this.tokenBucket.content;
    }
  }
  // src/infrastructure/external/cub/transport_budget.ts
  var c6 = 12, oY = 20;
  function nZ() {
    let z = new Pz({ bucketSize: c6 * oY, interval: 1000, tokensPerInterval: 1000 });
    return z.content = z.bucketSize, () => z.tryRemoveTokens(oY) ? 0 : Math.max(1, z.getWaitTime(oY));
  }

  // src/infrastructure/external/cub/source_pause.ts
  function oZ(z, Y) {
    let X = nZ(), Z = 0, $ = 0, G = !1, J = 0, N = /* @__PURE__ */ new Set, W = /* @__PURE__ */ new Set;
    function H() {
      for (let U of [...N])
        U();
    }
    function B(U, D) {
      return new Promise((Q, A) => {
        let _ = gz(D, F), L = Number.isFinite(U) ? setTimeout(E, Math.min(U, 2147483647)) : void 0;
        function O() {
          if (!N.delete(E))
            return !1;
          return clearTimeout(L), _.release(), !0;
        }
        function E() {
          if (O())
            Q();
        }
        N.add(E);
        function F() {
          if (O())
            A(new R("cancelled"));
        }
        try {
          _.attach();
        } catch {
          F();
        }
      });
    }
    function V() {
      if (G)
        return 1 / 0;
      let U = Z - Date.now();
      return U > 0 ? U : X();
    }
    return async (U, D) => {
      let Q = Symbol();
      W.add(Q);
      try {
        for (;; ) {
          let L = W.values().next().value === Q ? V() : 1 / 0;
          if (!L)
            break;
          await B(L, D);
        }
      } finally {
        if (W.delete(Q), W.size)
          H();
      }
      let A = J, _ = Z !== 0;
      if (_)
        G = !0, Y();
      try {
        let L = await U(async () => {
          while (A === J) {
            let O = X();
            if (!O)
              return;
            await B(O, D);
          }
          throw new R("rate_limited");
        });
        if (_ && A === J)
          $ = 0, Z = 0;
        return L;
      } catch (L) {
        if (L instanceof Wz) {
          J++;
          let O = Math.min(60000, 5000 * 2 ** Math.min($++, 4)), E = L.waitMs ?? Math.floor(O * (0.8 + Math.random() * 0.2));
          Z = Math.max(Z, Date.now() + Math.max(1000, E)), z();
        } else if (_ && A === J && !(L instanceof R && L.kind === "cancelled"))
          Z = Date.now() + 5000;
        throw L;
      } finally {
        if (_)
          G = !1, H();
      }
    };
  }

  // src/infrastructure/external/cub/automatic_transport.ts
  function sZ(z) {
    let Y = oZ(() => z.rateLimited?.(), () => z.probe?.("source")), X = 0, Z = 0, $ = !1, G = !1;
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
    function N(H, B, V) {
      return uZ(B), z.attempt?.("native"), z.native(H, void 0, V);
    }
    let W = (H, B) => Y(async (V) => {
      if (!z.direct || J() || $ || X > Date.now())
        return N(H, B);
      let U = X !== 0;
      if (U)
        $ = !0, z.probe?.("route");
      z.attempt?.("direct");
      let D = Date.now();
      try {
        let Q = await z.direct(H, B);
        if (U)
          X = 0, Z = 0;
        return Q;
      } catch (Q) {
        if (!(Q instanceof Fz))
          throw Q;
        if (!X || U)
          X = Date.now() + Math.min(300000, 30000 * 2 ** Math.min(Z++, 4)), z.fallback();
        await V();
        let A = _z - Math.max(0, Date.now() - D);
        if (A <= 0)
          throw new R("timeout");
        return N(H, B, A);
      } finally {
        if (U)
          $ = !1;
      }
    }, B);
    return async (H, B) => {
      try {
        return await W(H, B);
      } catch (V) {
        if (!(V instanceof Wz) || !B)
          throw V;
        return W(H, B);
      }
    };
  }

  // src/infrastructure/external/cub/cub_request.ts
  var n6 = 5000;
  function o6(z) {
    try {
      if (z && typeof z === "object" && "status" in z && z.status === 429)
        return BY(429, () => ("getResponseHeader" in z) && typeof z.getResponseHeader === "function" ? z.getResponseHeader("Retry-After") : void 0);
    } catch {}
    return new R("transport");
  }
  function UY(z) {
    return async (Y, X, Z) => {
      let $;
      try {
        $ = z();
      } catch (G) {
        throw new R("transport", G);
      }
      return s6($, Y, Z);
    };
  }
  function s6(z, Y, X = _z) {
    return new Promise((Z, $) => {
      let G = (W) => {
        clearTimeout(J), $(W);
      }, J = setTimeout(async () => {
        G(new R("timeout"));
        try {
          await z.clear?.();
        } catch {}
      }, X);
      function N(W) {
        try {
          if (W && (typeof W === "object" || typeof W === "function") && "then" in W)
            return G(new R("malformed"));
        } catch {
          return G(new R("malformed"));
        }
        clearTimeout(J), Z(W);
      }
      try {
        z.timeout?.(Math.min(n6, X)), z.native(Y, N, (W) => G(o6(W)), null, { dataType: "json" });
      } catch (W) {
        G(new R("transport", W));
      }
    });
  }

  // src/infrastructure/external/cub/fetch_transport.ts
  function iZ(z) {
    if (z instanceof Error && z.name === "AbortError")
      throw new R("cancelled");
  }
  function aZ(z) {
    try {
      z.abort();
    } catch {}
  }
  async function i6(z, Y, X) {
    let Z;
    try {
      Z = await z.fetch(Y, { signal: X.signal, credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer" });
    } catch ($) {
      throw iZ($), new Fz;
    }
    if (!Z.ok) {
      let $ = BY(Z.status, () => Z.headers.get("Retry-After"));
      throw aZ(X), $;
    }
    try {
      return await Z.json();
    } catch ($) {
      throw iZ($), new R("malformed");
    }
  }
  function a6(z, Y, X) {
    return new Promise((Z, $) => {
      let G;
      try {
        G = new z.AbortController;
      } catch {
        $(new Fz);
        return;
      }
      let J = !1, N = gz(X, () => H("cancelled"));
      function W() {
        if (J)
          return !1;
        return J = !0, clearTimeout(B), N.release(), !0;
      }
      function H(V) {
        if (!W())
          return;
        $(new R(V)), aZ(G);
      }
      let B = setTimeout(() => H("timeout"), _z);
      try {
        N.attach();
      } catch {
        H("cancelled");
      }
      if (J)
        return;
      i6(z, Y, G).then((V) => {
        if (W())
          Z(V);
      }, (V) => {
        if (W())
          $(V);
      });
    });
  }
  function rZ(z) {
    try {
      if (typeof z.fetch !== "function" || typeof z.AbortController !== "function" || typeof z.AbortController.prototype.abort !== "function" || !("signal" in z.Request.prototype))
        return;
      return (Y, X) => a6(z, Y, X);
    } catch {
      return;
    }
  }

  // src/infrastructure/external/cub/cub_detail_url.ts
  function tZ(z) {
    return typeof z === "string" && /^[a-z]{2}(?:[-_][a-z]{2})?$/i.test(z) ? z : "en";
  }
  function eZ(z) {
    return /^[a-z0-9]+(?:[.-][a-z0-9]+)+$/i.test(z);
  }
  function z0(z, Y, X, Z) {
    let $ = [Z.split(/[-_]/)[0], "en", "null"].filter((G, J, N) => N.indexOf(G) === J);
    return "https://tmdb." + z + "/3/" + X.type + "/" + X.id + "?api_key=" + encodeURIComponent(Y) + "&append_to_response=content_ratings,release_dates,external_ids,keywords,alternative_titles,images&include_image_language=" + $.join(",") + "&language=" + Z;
  }

  // src/infrastructure/external/cub/cub_title_payload.ts
  var sY = Object.freeze({ imdb: "imdb_rating", kp: "kp_rating" }), Y0 = Object.freeze(Object.keys(sY));
  function X0(z, Y) {
    if (!z || typeof z !== "object" || !("id" in z))
      return "malformed";
    if (yY(Y.type, z.id)?.id !== Y.id)
      return "mismatch";
    let X = { ...z };
    return S((Z) => (Z in sY) ? e(X[sY[Z]]) : null);
  }

  // src/infrastructure/external/cub/ratings_source.ts
  function Z0(z, Y = UY(() => z.createRequest())) {
    return {
      provides: Y0,
      async fetch(X, Z) {
        let $, G, J;
        try {
          $ = z.domain(), G = z.apiKey(), J = z.language();
        } catch (B) {
          throw new R("not_configured", B);
        }
        if (!eZ($) || !G)
          throw new R("not_configured");
        let N;
        try {
          N = z0($, G, X, tZ(J));
        } catch (B) {
          if (B instanceof URIError)
            throw new R("not_configured", B);
          throw B;
        }
        let W = await Y(N, Z), H;
        try {
          H = X0(W, X);
        } catch {
          throw new R("malformed");
        }
        if (typeof H === "string")
          throw new R(H);
        return H;
      }
    };
  }

  // src/application/ports/repositories/title_repository.ts
  class l extends Jz {
    port = "ratings_storage";
    name = "RatingsStorageError";
  }

  // src/infrastructure/repositories/indexeddb/schema/ratings_v1.ts
  var J0 = "lampa-poster-ratings", AY = "ratings", aY = "expires";
  function r6(z) {
    z.createObjectStore(AY).createIndex(aY, "expires");
  }
  var rY = Object.freeze([r6]), N0 = rY.length;
  function tY(z) {
    return z.type + ":" + z.id;
  }
  var iY = Object.freeze({ imdb: "imdb", kp: "kp" }), W0 = Object.freeze(["imdb", "kp"]);
  function $0(z) {
    return { [iY.imdb]: z.imdb, [iY.kp]: z.kp };
  }
  function G0(z) {
    let Y = { ...z };
    return S((X) => e(Y[iY[X]]));
  }
  function t6(z) {
    if (!Array.isArray(z))
      return W0;
    return b.filter((Y) => z.includes(Y));
  }
  function H0(z) {
    let Y = { ...$0(z.ratings), expires: z.freshness.expiresAt };
    if (z.retry)
      Y.retryAfter = z.retry.notBefore;
    if (z.partialCard)
      Y.partialCard = !0;
    if (z.lastCard)
      Y.lastCard = $0(z.lastCard);
    if (z.coverage.join() !== W0.join())
      Y.sources = [...z.coverage];
    return Y;
  }
  function B0(z, Y) {
    let X = z && typeof z === "object" && "expires" in z && typeof z.expires === "number" ? bz(z.expires) : null;
    if (!z || typeof z !== "object" || !X)
      return null;
    let Z = "lastCard" in z && z.lastCard;
    return {
      key: Y,
      ratings: G0(z),
      freshness: X,
      retry: "retryAfter" in z && typeof z.retryAfter === "number" ? $Y(z.retryAfter) : null,
      partialCard: "partialCard" in z && z.partialCard === !0,
      lastCard: Z && typeof Z === "object" && "imdb" in Z && "kp" in Z ? G0(Z) : null,
      coverage: t6("sources" in z ? z.sources : void 0)
    };
  }

  // src/infrastructure/repositories/indexeddb/indexeddb_connection.ts
  var eY = 500;
  function V0(z) {
    let Y = 0, X;
    function Z() {
      if (!z)
        return Promise.reject(new l("unavailable"));
      if (X)
        return X;
      if (Y >= 2)
        return Promise.reject(new l("timeout"));
      let G;
      try {
        G = z.open(J0, N0);
      } catch (N) {
        return Promise.reject(new l("unavailable", N));
      }
      Y++;
      let J = new Promise((N, W) => {
        let B = setTimeout(() => {
          if (X === J)
            X = void 0;
          W(new l("timeout"));
        }, eY);
        G.onupgradeneeded = (V) => {
          for (let U of rY.slice(V.oldVersion))
            U(G.result);
        }, G.onerror = () => {
          if (clearTimeout(B), Y--, X === J)
            X = void 0;
          W(new l("unavailable", G.error));
        }, G.onblocked = () => {
          clearTimeout(B), W(new l("timeout"));
        }, G.onsuccess = () => {
          clearTimeout(B), Y--;
          let V = G.result;
          if (X !== J && X) {
            V.close();
            return;
          }
          let U = Promise.resolve(V);
          X = U;
          let D = () => {
            if (X === U)
              X = void 0;
          };
          V.onclose = D, V.onversionchange = () => {
            V.close(), D();
          }, N(V);
        };
      });
      return X = J, J;
    }
    async function $(G, J) {
      let N = await Z();
      return new Promise((W, H) => {
        let B, V;
        try {
          B = N.transaction(AY, G);
          try {
            V = J(B.objectStore(AY));
          } catch (D) {
            try {
              B.abort();
            } catch {}
            throw D;
          }
        } catch (D) {
          return H(new l("unavailable", D));
        }
        let U = setTimeout(() => {
          try {
            B.abort();
          } catch (D) {
            if (D instanceof DOMException && D.name === "InvalidStateError") {
              U = setTimeout(() => H(new l("timeout")), eY);
              return;
            }
          }
          H(new l("timeout"));
        }, eY);
        B.oncomplete = () => {
          clearTimeout(U), W(V.result);
        }, B.onabort = () => {
          clearTimeout(U), H(new l("aborted", B.error));
        };
      });
    }
    return { transact: $ };
  }

  // src/infrastructure/repositories/indexeddb/stored_titles_limit.ts
  var e6 = 1e4;
  function U0(z, Y, X = e6) {
    let Z = z.count();
    Z.onsuccess = () => {
      let $ = Z.result - X;
      if ($ <= 0)
        return;
      let G = z.index(aY).getAllKeys(void 0, $ + 1);
      G.onsuccess = () => {
        let J = G.result.filter((H) => H !== Y).slice(0, $);
        for (let H of J)
          z.delete(H);
        let N = $ - J.length;
        if (N <= 0)
          return;
        let W = z.getAllKeys(void 0, N + 1);
        W.onsuccess = () => {
          for (let H of W.result.filter((B) => B !== Y).slice(0, N))
            z.delete(H);
        };
      };
    };
  }

  // src/infrastructure/repositories/indexeddb/indexeddb_title_repository.ts
  function A0(z) {
    let { transact: Y } = V0(z);
    return {
      async find(X) {
        let Z;
        try {
          Z = await Y("readonly", (G) => G.get(tY(X)));
        } catch {
          return { status: "unavailable" };
        }
        let $ = B0(Z, X);
        return $ ? { status: "found", title: zz.restore($) } : { status: "absent" };
      },
      async save(X) {
        let Z = tY(X.key), $ = H0(X.snapshot());
        await Y("readwrite", (G) => {
          let J = G.put($, Z);
          return U0(G, Z), J;
        });
      },
      async clear() {
        await Y("readwrite", (X) => X.clear());
      }
    };
  }

  // src/infrastructure/system/browser_scheduler.ts
  var Q0 = Object.freeze({
    after(z, Y) {
      try {
        let X = setTimeout(Y, z);
        return () => clearTimeout(X);
      } catch (X) {
        throw new p("failed", X);
      }
    }
  });

  // src/infrastructure/system/console_diagnostics.ts
  var D0 = Object.freeze({
    report(z) {
      try {
        console.debug("[poster-ratings] " + z.code + (z.detail ? ": " + z.detail : ""));
      } catch {}
    }
  });

  // src/infrastructure/system/system_clock.ts
  var E0 = Object.freeze({ now: () => Date.now() });

  // src/presentation/lampa/markup/lampa_markup.ts
  var K = Object.freeze({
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
  var u = Object.freeze({
    imdb: Object.freeze({ label: "IMDb", setting: "Show IMDb", cardField: "imdb_rating", nativeScore: "rate--imdb" }),
    kp: Object.freeze({ label: "KP", setting: "Show Kinopoisk", cardField: "kp_rating", nativeScore: "rate--kp" })
  }), s = Object.freeze(Object.keys(u));
  function Iz(z) {
    return Object.fromEntries(s.map((Y) => [Y, z(Y)]));
  }

  // src/presentation/lampa/host/read_card.ts
  function Bz(z) {
    return typeof z === "number" || typeof z === "string" ? z : null;
  }
  function z8(z) {
    if (!z.media_type && "profile_path" in z || z.profile_path || z.known_for_department || z.episode_number != null || z.season_number != null || z.media_type && z.media_type !== "movie" && z.media_type !== "tv")
      return !1;
    if (z.source != null && Bz(z.source) === null)
      return !1;
    return z.tmdb_id == null || Bz(z.tmdb_id) !== null || Bz(z.id) === null;
  }
  function n(z) {
    if (!z || typeof z !== "object")
      return null;
    let Y = z;
    if (!z8(Y))
      return null;
    return {
      type: Y.media_type === "tv" || !Y.media_type && (Y.original_name || Y.first_air_date || Y.name) ? "tv" : "movie",
      tmdbId: Bz(Y.tmdb_id),
      catalogId: Bz(Y.id),
      catalog: Y.source ? String(Y.source) : null,
      voteAverage: Bz(Y.vote_average),
      ...Iz((Z) => Bz(Y[u[Z].cardField]))
    };
  }

  // src/presentation/lampa/host/catalog_rows.ts
  function Y8(z) {
    let Y = "data" in z && z.data;
    if (!Y || typeof Y !== "object" || !("results" in Y) || !Array.isArray(Y.results))
      return null;
    return Y.results.map(n).filter((Z) => Z?.catalogId != null || Z?.tmdbId != null);
  }
  function K0(z, Y) {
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
      if (G.type !== "toggle" || !N.matches(K.catalogRow) || !N.closest(K.activity + "." + K.activeActivity))
        return;
      X = N, Z = Y8(G), Y();
    }), () => {
      if (!X?.isConnected)
        return X = null, Z = null, null;
      if (!X.closest(K.activity + "." + K.activeActivity))
        return null;
      return Z ? { owner: X, cards: Z } : null;
    };
  }

  // src/presentation/lampa/host/feed_index.ts
  function pz(z) {
    return !!z && typeof z === "object";
  }
  function zX(z) {
    return typeof z === "string" || typeof z === "number";
  }
  function QY(z) {
    return typeof z === "string" ? z.split(/[?#]/)[0]?.split("/").pop() : void 0;
  }
  function YX(z, Y) {
    return z.type === Y.type && z.catalog === Y.catalog && String(z.catalogId) === String(Y.catalogId) && (z.tmdbId === Y.tmdbId || z.tmdbId != null && Y.tmdbId != null && String(z.tmdbId) === String(Y.tmdbId));
  }
  function X8(z, Y) {
    if (z === void 0)
      return Y;
    if (!z || !YX(z, Y))
      return null;
    return {
      ...z,
      ...Iz((X) => z[X] ?? Y[X]),
      voteAverage: z.voteAverage ?? Y.voteAverage ?? null
    };
  }
  function Z8(z) {
    let Y = [], X = /* @__PURE__ */ new Map;
    for (let Z of z) {
      if (!pz(Z) || !pz(Z.data))
        continue;
      let $ = Z.data, G = QY($.poster_path), J = Z.card_type;
      if (J !== "movie" && J !== "tv")
        continue;
      if (!zX(Z.card_id) || $.tmdb_id != null && !zX($.tmdb_id))
        continue;
      if ($.id != null && (!zX($.id) || String($.id) !== String(Z.card_id)))
        continue;
      let N = n({ ...$, id: Z.card_id, media_type: J });
      if (!N || N.catalogId === null)
        continue;
      if (Y.push(N), !G || G === "img_broken.svg")
        continue;
      X.set(G, X8(X.get(G), N));
    }
    return { index: X, cards: Y };
  }
  function L0(z) {
    if (!pz(z) || !pz(z.params) || typeof z.params.url !== "string")
      return null;
    if (!/\/api\/feed\/all(?:[?#]|$)/.test(z.params.url) || !pz(z.data) || !Array.isArray(z.data.result))
      return null;
    let Y = z.data.result, X;
    function Z() {
      if (!X)
        X = Z8(Y ?? []), Y = void 0;
      return X;
    }
    return {
      find($) {
        let G = QY($);
        return G ? Z().index.get(G) ?? null : null;
      },
      all: () => Z().cards
    };
  }

  // src/presentation/lampa/host/feed_snapshots.ts
  function O0(z) {
    let Y = QY(z.querySelector(K.feedPoster)?.getAttribute("src"));
    return Y && Y !== "img_broken.svg" ? Y : null;
  }
  function _0(z, Y, X) {
    let Z = /* @__PURE__ */ new WeakMap, $ = /* @__PURE__ */ new WeakMap, G = () => Y.querySelector("." + K.activeActivity + " " + K.activityBody);
    return z.Listener.follow("request_secuses", (J) => {
      let N = L0(J);
      if (!N)
        return;
      let W = G();
      if (!W)
        return;
      let H = W.querySelectorAll(K.feedItem);
      if (H.length && Z.has(W)) {
        let B = /* @__PURE__ */ new WeakMap;
        H.forEach((V) => B.set(V, {
          image: O0(V),
          text: V.querySelector(K.feedInfo)?.textContent ?? null
        })), $.set(W, { lookup: N, previous: B });
        return;
      }
      if ($.delete(W), Z.set(W, N), H.length)
        X();
    }), Y.addEventListener("update", ({ target: J }) => {
      if (!(J instanceof HTMLElement) || !J.matches(K.feedItem))
        return;
      let N = J.closest(K.activityBody);
      if (N)
        $.get(N)?.previous.delete(J);
    }, !0), {
      find(J, N) {
        let W = J.closest(K.activityBody), H = O0(J);
        if (!W)
          return null;
        let B = $.get(W), V = B?.previous.get(J);
        if (B && (!V || H && (V.image !== H || V.text !== (N?.textContent ?? null))))
          Z.set(W, B.lookup), $.delete(W), queueMicrotask(X);
        return Z.get(W)?.find(H) ?? null;
      },
      current() {
        let J = G();
        if (!J?.querySelector(K.feedItem))
          return null;
        let N = Z.get(J)?.all();
        return N ? { owner: J, cards: N } : null;
      }
    };
  }

  // src/presentation/lampa/host/feed_cards.ts
  function $8(z) {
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
  function F0(z, Y, X) {
    let Z = _0(z, Y, X), $ = /* @__PURE__ */ new WeakMap;
    function G(J) {
      let N = J.querySelector(K.feedInfo), W = Z.find(J, N), { imdb: H, kp: B, text: V } = $8(N);
      if (N) {
        let D = $.get(N);
        if (D && D.text === N.textContent && (!W || !YX(D.card, W)))
          return { input: W, metadata: V, info: N };
        if (W)
          $.set(N, { text: N.textContent, card: W });
      }
      return { input: W ? { ...W, inline: { imdb: H, kp: B } } : H || B ? n({ imdb_rating: H, kp_rating: B }) : null, metadata: V, info: N };
    }
    return { read: G, current: Z.current };
  }

  // src/presentation/lampa/host/host_event.ts
  function XX(z) {
    return typeof z === "object" && z !== null && "type" in z && typeof z.type === "string";
  }
  function G8(z) {
    if (!XX(z) || z.type !== "complite")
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
  function P0(z) {
    return XX(z) && z.type === "ready";
  }
  function I0(z, Y) {
    z.Listener.follow("full", (X) => {
      let Z = G8(X);
      if (Z)
        Y(Z.element, Z.movie);
    });
  }
  function M0(z, Y, X) {
    z.Listener.follow("activity", (Z) => {
      if (!XX(Z) || Z.type !== "start" && Z.type !== "archive")
        return;
      X?.(), requestAnimationFrame(Y);
    });
  }

  // src/presentation/lampa/host/lampa_views.ts
  function ZX(z) {
    return z.matches(K.feedItem);
  }
  function R0(z, Y) {
    let X = z.closest(K.activity);
    if (!z.isConnected || X && !X.classList.contains(K.activeActivity))
      return null;
    if (ZX(z))
      return z.querySelector(K.feedHeader);
    return z.querySelector(Y ? K.detailRatings : K.posterRatings);
  }
  function j0(z) {
    return z.matches(K.collection) ? null : n(z.card_data);
  }
  function T0(z) {
    return z.matches(K.detailHeader) ? z : z.querySelector(K.detailHeader);
  }

  // src/presentation/lampa/host/catalog_window.ts
  function x0(z, Y) {
    let X = /* @__PURE__ */ new WeakMap, Z = /* @__PURE__ */ new WeakMap, $ = /* @__PURE__ */ new WeakSet;
    function G(N) {
      let W = N ?? z, H = X.get(W);
      if (!H) {
        let B = z.defaultView?.innerHeight ?? 720, V = Math.ceil(B * 0.75);
        H = new IntersectionObserver((U, D) => {
          for (let Q of U) {
            let A = Q.target;
            if (Z.get(A) !== D)
              continue;
            if (Q.isIntersecting && A.isConnected)
              $.add(A);
            else
              $.delete(A);
            Y(A);
          }
        }, { root: N, rootMargin: V + "px 100% " + 2 * V + "px 100%" }), X.set(W, H);
      }
      return H;
    }
    function J(N) {
      Z.get(N)?.unobserve(N), Z.delete(N), $.delete(N);
    }
    return {
      add(N) {
        let W = N.closest(K.catalogRow + ", " + K.catalogGrid);
        if (!W || !N.matches(K.poster))
          return J(N), !1;
        let H = G(W.closest(K.verticalScroll));
        if (Z.get(N) !== H)
          J(N), Z.set(N, H), H.observe(N);
        return !0;
      },
      has: (N) => $.has(N),
      redraw(N) {
        let W = [K.catalogRow, K.catalogGrid].map((H) => H + " " + K.poster).join(",");
        z.querySelectorAll(W).forEach(N);
      },
      remove: J
    };
  }

  // src/presentation/lampa/host/observe_cards.ts
  var DY = K.poster + ", " + K.feedItem, EY = DY + ", " + K.detailHeader, J8 = [EY, K.posterRatings, K.posterNativeVote, K.feedHeader, K.feedLabel, K.feedInfo, K.feedPoster, K.detailRatings, K.detailLabels].join(", "), N8 = [K.posterRatings, K.detailRatings, K.feedItem + " *"].join(", "), W8 = K.posterNativeVote + ", " + K.feedInfo;
  function S0(z, Y, X, Z, $, G = () => {}, J = () => {}) {
    let N = /* @__PURE__ */ new Set, W = /* @__PURE__ */ new WeakSet, H = x0(z, B);
    function B(E) {
      if (E.isConnected && (W.has(E) || H.has(E) || E.matches(K.feedItem))) {
        if (N.has(E))
          return;
        N.add(E), Y(E);
      } else
        N.delete(E), X(E);
    }
    let V = new IntersectionObserver((E) => {
      for (let F of E) {
        let P = F.target, M = F.isIntersecting && P.isConnected && !W.has(P) && N.has(P);
        if (F.isIntersecting && P.isConnected)
          W.add(P);
        else
          W.delete(P);
        if (B(P), M)
          Y(P);
      }
    });
    function U(E, F, P) {
      if (!(E instanceof HTMLElement))
        return;
      if (E.matches(F))
        P(E);
      E.querySelectorAll(F).forEach(P);
    }
    let D = !1;
    function Q() {
      if (D)
        return;
      D = !0, queueMicrotask(() => {
        D = !1, G();
      });
    }
    function A(E) {
      if (!E.isConnected)
        return;
      if (V.observe(E), E.matches(K.feedItem)) {
        if (!N.has(E))
          B(E), Q();
      } else if (H.add(E))
        J(E);
    }
    function _(E) {
      if (E.matches(DY) || Z(E)) {
        A(E);
        return;
      }
      let F = E.closest(EY);
      if (F && N.has(F))
        Y(F);
    }
    function L(E) {
      if (E.isConnected)
        return;
      V.unobserve(E), W.delete(E), H.remove(E), Q(), N.delete(E), X(E);
    }
    new MutationObserver((E) => {
      let F = /* @__PURE__ */ new Set;
      for (let P of E) {
        P.addedNodes.forEach((x) => U(x, J8, _)), P.removedNodes.forEach((x) => U(x, EY, L));
        let M = P.target;
        if (!(M instanceof HTMLElement))
          continue;
        let q = P.type === "attributes" ? M.matches(K.feedPoster) : Array.from(P.removedNodes).some((x) => x instanceof HTMLElement && (x.matches(K.feedPoster) || x.querySelector(K.feedPoster))), v = P.removedNodes.length && M.matches(N8) && Array.from(P.removedNodes).some((x) => x instanceof HTMLElement && x.matches($));
        if (q || v || M.matches(W8)) {
          let x = M.closest(EY);
          if (x && N.has(x))
            F.add(x);
        }
      }
      F.forEach(Y);
    }).observe(z.body, { childList: !0, subtree: !0, attributeFilter: ["src"] }), z.querySelectorAll(DY).forEach(A);
    for (let E of ["visible", "update"])
      z.addEventListener(E, ({ target: F }) => {
        if (F instanceof HTMLElement && F.matches(DY)) {
          if (A(F), N.has(F))
            queueMicrotask(() => Y(F));
        }
      }, !0);
    return {
      visible: N,
      observe: A,
      inViewport: (E) => W.has(E),
      redrawPreviews: () => H.redraw(J)
    };
  }

  // src/presentation/lampa/settings/settings_translations.ts
  var H8 = Object.freeze({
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
  function C0(z, Y) {
    if (typeof Y !== "string")
      return z;
    let X = Y.trim().toLowerCase().split(/[-_]/)[0], Z = H8[z];
    return X && Object.prototype.hasOwnProperty.call(Z, X) ? Z[X] : z;
  }

  // src/presentation/lampa/settings/settings_screen.ts
  var Mz = "poster_ratings";
  function q0(z, Y, X) {
    let Z = (J) => C0(J, z.Storage.field("language"));
    z.SettingsApi.addComponent({
      component: Mz,
      get name() {
        return Z("Ratings");
      },
      icon: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/></svg>'
    });
    let $ = [
      ...s.map((J) => [J, u[J].setting]),
      ["enrich", "Update ratings via CUB"]
    ];
    for (let [J, N] of $)
      z.SettingsApi.addParam({
        component: Mz,
        param: { name: Mz + "_" + J, type: "trigger", default: !0 },
        field: { get name() {
          return Z(N);
        } },
        onChange: () => setTimeout(Y, 0)
      });
    z.SettingsApi.addParam({
      component: Mz,
      param: { name: Mz + "_clear", type: "button" },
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
      let N = z.Storage.field(Mz + "_" + J);
      return N !== !1 && N !== "false";
    };
    return () => ({ ...Iz((J) => G(J)), enrich: G("enrich") });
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
  }), w0 = [I.posterBadge, I.detailScore, I.feedRow, I.feedScore, I.feedMetadata].map((z) => "." + z).join(", ");

  // src/presentation/lampa/views/styles.ts
  var JX = "." + I.posterHasRatings, B8 = JX + " > " + K.posterIcons, V8 = K.widePoster + " " + JX + " > " + K.watched, KY = B8 + ", " + V8, f0 = K.poster + " " + K.posterRatings, LY = f0 + " > " + K.posterType, U8 = `
  ${JX}:not(.${I.posterHasCount}) > ${K.posterNativeVote} { display:none!important }
  .${I.posterBadge} {
    display:inline-block;padding:.2em .5em;background:rgba(0,0,0,.5);color:white;border-radius:1em;
    font-weight:700;line-height:1;pointer-events:none;box-sizing:border-box;white-space:normal;text-align:center;
    position:absolute;z-index:2;top:.35em;left:50%;transform:translateX(-50%);width:max-content;
    max-width:calc(100% - .7em);font-size:.82em
  }
  .${I.posterBadge} > span { white-space:nowrap }
  .${I.posterBadge}.${I.compactBadge} { letter-spacing:-.06em }
  ${f0} { container:lpr-poster / inline-size }
  ${KY}, ${LY} { --lpr-row:3.48 }
  ${KY} { top:calc(var(--lpr-row) * 1em)!important }
  ${LY} { top:calc(var(--lpr-row) * 1.25em)!important }
  @container lpr-poster (min-width:9em) {
    ${KY}, ${LY} { --lpr-row:2.66 }
  }
  @container lpr-poster (min-width:12.5em) {
    ${KY}, ${LY} { --lpr-row:1.84 }
  }
`, A8 = Object.freeze([...K.detailNativeScores, ...s.map((z) => u[z].nativeScore)]), jz = "." + I.detailActive, Rz = "." + I.detailScore, GX = K.cardifyControls + ":has(> " + K.cardifyRatings + " > " + jz + ")", OY = GX + " > " + K.cardifyRatings, $X = OY + " " + K.reactions + ":not(.focus) " + K.fire, Q8 = `
  ${A8.map((z) => jz + " > ." + z).join(",")} { display:none!important }
  ${Rz} > div:last-child { display:block }
  ${Rz} > div:first-child { width:auto;min-width:1.8em;white-space:nowrap }
  ${jz} > ${Rz} { margin-right:0!important }
  ${jz} > ${Rz} + ${Rz} { margin-left:.45em!important }
  ${jz} > ${Rz} + :is(${K.detailLabels}) { margin-left:1em!important }
`, D8 = `
  ${GX} { flex-wrap:wrap;row-gap:.5em }
  ${GX} > ${K.cardifyActions} { flex:1 0 min-content;max-width:100% }
  ${OY} { margin-left:auto;max-width:100%;min-height:3.6em;flex-wrap:wrap;justify-content:flex-end;gap:.5em .62em }
  ${OY} > ${K.reactions} { margin:0 }
  ${$X} { padding:0;background:none }
  ${$X} ${K.reactionIcon} { box-sizing:content-box;padding:.5em;border-radius:50%;background:rgba(0,0,0,.3) }
  ${$X} ${K.reactionCount} { position:static;padding:0 0 0 .4em;white-space:nowrap }
  ${OY} > ${jz} { margin-left:0;flex-wrap:wrap;justify-content:flex-end;row-gap:.5em }
`, E8 = `
  .${I.feedMetadata} + ${K.feedInfo} { display:none!important }
  .${I.feedMetadata} { font-size:1.3em;opacity:.5;margin-top:.7em }
  ${K.feedMini} .${I.feedMetadata} { font-size:1.1em }
  ${K.feedHeader}:has(> .${I.feedRow}) { container:lpr-feed / inline-size }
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
`, K8 = `
  .settings-param[data-name^="poster_ratings_"] > .settings-param__name {
    text-wrap:balance;line-height:1.4;margin-top:-.2em;margin-bottom:.2em
  }
  .settings-param--button[data-name^="poster_ratings_"] > .settings-param__name { margin-bottom:-.2em }
`;
  function k0(z) {
    let Y = z.createElement("style");
    Y.textContent = U8 + Q8 + D8 + E8 + K8, z.head.appendChild(Y);
  }

  // src/presentation/lampa/controllers/list_preload.ts
  function h0(z, Y, X) {
    let Z = /* @__PURE__ */ new WeakMap, $ = null, G, J;
    function N() {
      J?.(), J = void 0, $ = null, G = void 0;
    }
    function W() {
      let H = Y();
      if (!H)
        return N();
      let B = X();
      if ($ === H.cards && G?.imdb === B.imdb && G.kp === B.kp && G.enrich === B.enrich)
        return;
      if (N(), $ = H.cards, G = B, J = z.preload($, B, Z.get(H.owner)), B.imdb || B.kp)
        Z.set(H.owner, $);
    }
    return { sync: W, stop: N };
  }

  // src/presentation/lampa/controllers/rating_bindings.ts
  function b0(z, Y) {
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
      let B = { signature: H.signature, observation: H.observation, target: N, tracking: null };
      X.set(J, B), B.tracking = H.start({
        priority: () => B.target.priority?.() ?? "visible",
        show: (V) => B.target.show(V, H.tmdb),
        isCurrent: () => {
          if (X.get(J) !== B)
            return !1;
          let V = z(J);
          if (V && V.element === B.target.element && Y(V.input).signature === B.signature)
            return B.target = V, !0;
          return G(J), !1;
        }
      });
    }
    return { update: G, detach: Z, preview: $ };
  }

  // src/presentation/lampa/presenters/detail_ratings_presenter.ts
  function NX(z, Y = null) {
    let X = [];
    if (Y)
      X.push({ source: "tmdb", name: "TMDB", value: Y });
    for (let Z of s) {
      let $ = z[Z];
      if ($)
        X.push({ source: Z, name: u[Z].label.toUpperCase(), value: $ });
    }
    return X;
  }

  // src/presentation/lampa/presenters/poster_badge_presenter.ts
  function y0(z, Y = null) {
    let X = s.flatMap((Z) => {
      let $ = z[Z];
      return $ ? [u[Z].label + " " + $] : [];
    });
    if (Y)
      X.push("TMDB " + Y);
    return { labels: X };
  }

  // src/presentation/lampa/views/badge_view.ts
  var L8 = 28;
  function v0(z, Y) {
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
    let Z = O8(X, Y.labels) > L8;
    if (X.classList.contains(I.compactBadge) !== Z)
      X.classList.toggle(I.compactBadge, Z);
    let $ = z.querySelector(":scope > " + K.posterNativeVote)?.textContent?.trim(), G = !!$ && !/^([0-9]([.,][0-9]+)?|10([.,]0+)?)$/.test($);
    if (z.classList.contains(I.posterHasCount) !== G)
      z.classList.toggle(I.posterHasCount, G);
    if (!z.classList.contains(I.posterHasRatings))
      z.classList.add(I.posterHasRatings);
  }
  function O8(z, Y) {
    let X = Y.join(" · ");
    if (z.textContent !== X)
      z.replaceChildren(...Y.flatMap((Z, $) => {
        let G = z.ownerDocument.createElement("span");
        return G.textContent = Z, $ ? [" · ", G] : [G];
      }));
    return X.length;
  }

  // src/presentation/lampa/views/score_blocks.ts
  function _8(z, Y, X) {
    let Z = z.createElement("div");
    return Z.className = K.detailScoreClass + " " + X, Z.dataset.lprSource = Y.source, Z.appendChild(z.createElement("div")), Z.appendChild(z.createElement("div")).textContent = Y.name, Z;
  }
  function _Y(z, Y, X, Z = null) {
    let $ = z.querySelectorAll(":scope > ." + X), G = new Map(Array.from($, (J) => [J.dataset.lprSource, J]));
    for (let [J, N] of G)
      if (!Y.some((W) => W.source === J))
        N.remove();
    for (let J of [...Y].reverse()) {
      let N = G.get(J.source) ?? _8(z.ownerDocument, J, X), W = N.firstElementChild;
      if (W.textContent !== J.value)
        W.textContent = J.value;
      if (!N.parentNode || Z && N.nextElementSibling !== Z)
        z.insertBefore(N, Z);
      Z = N;
    }
  }

  // src/presentation/lampa/views/detail_ratings_view.ts
  function g0(z, Y) {
    let X = z.querySelector(K.detailLabels.split(", ").map((Z) => ":scope > " + Z).join(", "));
    _Y(z, Y, I.detailScore, X), z.classList.toggle(I.detailActive, Y.length > 0);
  }

  // src/presentation/lampa/views/feed_ratings_view.ts
  function F8(z, Y, X) {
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
  function m0(z, Y, X, Z) {
    let $ = z.querySelector(":scope > ." + I.feedRow);
    if (Y)
      F8(Y, X, Z.length > 0);
    if (!Z.length) {
      $?.remove();
      return;
    }
    let G = $ ?? z.ownerDocument.createElement("div");
    if (!$)
      G.className = I.feedRow;
    let J = z.querySelector(":scope > " + K.feedLabel);
    if (!$ || J && G.nextElementSibling !== J)
      z.insertBefore(G, J);
    _Y(G, Z, I.feedScore);
  }

  // src/presentation/lampa/controllers/rating_targets.ts
  function p0(z, Y, X) {
    return (Z) => {
      let $ = z.has(Z), G = R0(Z, $);
      if (!G)
        return null;
      if ($)
        return {
          element: G,
          input: n(z.get(Z)),
          priority: () => "detail",
          show: (J, N) => g0(G, NX(J, N))
        };
      if (ZX(Z)) {
        let { input: J, metadata: N, info: W } = Y(Z);
        return {
          element: G,
          input: J,
          priority: () => X(Z) ? "visible" : "background",
          show: (H, B) => m0(G, W, N, NX(H, B))
        };
      }
      return {
        element: G,
        input: j0(Z),
        priority: () => X(Z) ? "visible" : "background",
        show: (J, N) => v0(G, y0(J, N))
      };
    };
  }

  // src/presentation/lampa/controllers/poster_controller.ts
  function d0(z, Y, X) {
    let Z = /* @__PURE__ */ new WeakMap;
    k0(X);
    let $ = F0(z, X, _), G = K0(z, () => W.sync()), J = p0(Z, $.read, (L) => Q(L)), N = q0(z, () => {
      W.stop(), _();
    }, async () => {
      W.stop();
      try {
        await Y.clear();
      } finally {
        for (let L of U)
          B(L);
        _();
      }
    }), W = h0(Y, () => $.current() ?? G(), N), { update: H, detach: B, preview: V } = b0(J, (L, O) => Y.prepare(L, N(), O)), { visible: U, observe: D, inViewport: Q, redrawPreviews: A } = S0(X, H, B, (L) => Z.has(L), w0, W.sync, V);
    function _() {
      for (let L of U)
        H(L);
      A(), W.sync();
    }
    I0(z, (L, O) => {
      let E = T0(L);
      if (!E)
        return;
      if (Z.set(E, O), D(E), U.has(E))
        H(E);
    }), M0(z, _, () => {
      let L = N();
      if (!L.enrich || !(L.imdb || L.kp))
        _();
    });
  }

  // src/presentation/lampa/host/lampa_catalogs.ts
  var l0 = Object.freeze(["cub", "tmdb"]);

  // src/presentation/lampa/host/lampa_cub_connection.ts
  var u0 = (z) => typeof z === "string" ? z : "";
  function c0(z) {
    return {
      domain: () => u0(z.Manifest?.cub_domain),
      apiKey: () => u0(z.TMDB?.key?.()),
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
  function n0(z, Y) {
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
  n0((z) => {
    let Y;
    try {
      Y = window.indexedDB;
    } catch {}
    let X = XZ(D0, window), Z = c0(z), $ = sZ({
      direct: rZ(window),
      native: UY(Z.createRequest),
      useHost: Z.useHost,
      rateLimited: () => X.measure?.("rateLimited"),
      probe: (J) => X.measure?.(J === "source" ? "sourceProbes" : "routeProbes"),
      attempt: (J) => X.measure?.(J === "direct" ? "directAttempts" : "nativeAttempts"),
      fallback: () => X.report({ code: "ratings_source.native_fallback" })
    }), G = lZ({
      lifecycle: oX,
      dispatch: wX,
      queries: TX,
      openChannel: YZ,
      repository: A0(Y),
      source: Z0(Z, $),
      clock: E0,
      scheduler: Q0,
      diagnostics: X,
      tmdbCatalogs: l0
    });
    d0(z, G, document);
  }, P0);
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
