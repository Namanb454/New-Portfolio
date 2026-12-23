export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {}
  // Instagram's built-in browser can refuse the clipboard API
  const t = document.createElement("textarea");
  t.value = text;
  t.readOnly = true;
  t.style.cssText = "position:fixed;top:0;opacity:0";
  document.body.append(t);
  t.select();
  t.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {}
  t.remove();
  return ok;
}
