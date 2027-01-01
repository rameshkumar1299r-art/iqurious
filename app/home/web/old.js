/* two small things older iPads lack and the PDF reader needs */
Promise.try ??= function (f, ...a) { return new this(r => r(f(...a))); };
Promise.withResolvers ??= function () { let resolve, reject; const promise = new this((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };
