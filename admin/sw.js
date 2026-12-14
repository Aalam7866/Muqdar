/* Active – the phone pages open without internet too: the page's own files are taken from the domain and kept for when there is none.
   Only these files; nothing of the shop's data goes through here or is kept here. */
"use strict";
var APP = /\/w\/sw\.js$/.test(self.location.pathname) ? "w" : "admin", BOX = "active-" + APP + "-1";
var FILES = ["./", APP + ".js", "manifest.json", "../app/phone.js", "../app/icon-192.png"].concat(APP === "admin" ? ["words.js", "more.js", "thobe.png"] : []).map(function (f) { return new URL(f, self.location.href).href; });

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(BOX).then(function (c) { return c.addAll(FILES); }).catch(function () { }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x.indexOf("active-" + APP + "-") === 0 && x !== BOX; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var url = e.request.url.split("#")[0].split("?")[0];
  if (e.request.method !== "GET" || FILES.indexOf(url) < 0) return;
  e.respondWith(fetch(url, { cache: "no-cache" }).then(function (r) {
    if (r.ok) { var copy = r.clone(); caches.open(BOX).then(function (c) { c.put(url, copy); }); }
    return r;
  }).catch(function () { return caches.match(url).then(function (r) { return r || Response.error(); }); }));
});
