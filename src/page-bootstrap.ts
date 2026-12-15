/**
 * Head IIFE injected by tapIndex into the official web index HTML.
 *
 * Kept intentionally minimal for DeepSeek Harness 0.3.0+: Harness 0.2.2+
 * persists settings/theme/models for all authenticated browsers regardless of
 * `connection.isLoopback`, so no `__ModuleLoader__` or `isLoopback` override is
 * needed anymore. Only small browser compatibility polyfills remain:
 *  - `crypto.randomUUID` over plain-HTTP LAN origins (non-secure context).
 *  - `AbortSignal.any` for older mobile browsers.
 *
 * Kept as an ES5 string so tests can eval it and the HTML injector can
 * splice it verbatim. Do not put `</script>` in this source.
 */
export const PAGE_BOOTSTRAP_SOURCE = '(function(){'
  + 'var c=globalThis.crypto;'
  + 'if(c&&typeof c.randomUUID!=="function"&&typeof c.getRandomValues==="function"){'
  + 'function u(){var b=c.getRandomValues(new Uint8Array(16));'
  + 'b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;var h=[];'
  + 'for(var i=0;i<16;i++){var s=b[i].toString(16);h[i]=s.length===1?"0"+s:s}'
  + 'return h[0]+h[1]+h[2]+h[3]+"-"+h[4]+h[5]+"-"+h[6]+h[7]+"-"+h[8]+h[9]+"-"+h[10]+h[11]+h[12]+h[13]+h[14]+h[15]}'
  + 'try{Object.defineProperty(c,"randomUUID",{value:u,configurable:true})}'
  + 'catch(e){try{c.randomUUID=u}catch(e2){}}}'
  + 'var AS=globalThis.AbortSignal;'
  + 'if(AS&&typeof AS.any!=="function"){AS.any=function(ss){var x=new AbortController();'
  + 'function a(){x.abort()};for(var i=0;i<ss.length;i++){if(ss[i].aborted){x.abort();return x.signal}'
  + 'ss[i].addEventListener("abort",a,{once:true})}return x.signal}}'
  + '})();'
