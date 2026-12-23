"use client";

/**
 * Runs in <head>, before anything is painted: tells the styles that scripts
 * are available and, on the first page of a visit, puts the loader up. If the
 * app never starts, the page is uncovered anyway.
 */
const code = `(function(d){d.dataset.js="";try{if(!sessionStorage.getItem("lco")){sessionStorage.setItem("lco","1");d.dataset.load="in";d.dataset.hold="";new Image().src="/imgs/logo-materials.webp";setTimeout(function(){if(d.dataset.load==="in"){delete d.dataset.load;delete d.dataset.hold}},9000)}}catch(e){}})(document.documentElement)`;

export default function BootScript() {
  return (
    <script
      // Only the copy in the served page has to run. React warns about
      // executable scripts it creates itself, as when the language changes.
      type={typeof window === "undefined" ? undefined : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}
