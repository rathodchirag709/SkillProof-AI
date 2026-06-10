export async function loadSections() {
  const includeBlocks = document.querySelectorAll("[data-include]");

  for (const block of includeBlocks) {
    const filePath = block.getAttribute("data-include");
    const response = await fetch(`${filePath}?v=${Date.now()}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`${filePath} load nahi hua`);
    }

    block.innerHTML = await response.text();
  }
}
