// Second-level menus in the site header. They are <details>, so they also open without this script.
// The block keeps these names out of the way of other page scripts.
{
  const groups = [...document.querySelectorAll(".nav-group")];
  const closeGroups = () => groups.forEach((group) => { group.open = false; });
  for (const group of groups) {
    // The page scripts close the mobile menu on any click inside it; opening a group must not count.
    group.querySelector("summary").addEventListener("click", (event) => event.stopPropagation());
    group.addEventListener("toggle", () => { if (group.open) groups.forEach((other) => { if (other !== group) other.open = false; }); });
    for (const link of group.querySelectorAll("a")) {
      link.addEventListener("click", closeGroups);
      if (link.pathname === location.pathname && !link.hash) { link.setAttribute("aria-current", "page"); group.classList.add("is-current"); }
    }
  }
  document.addEventListener("click", (event) => { if (!event.target.closest(".nav-group")) closeGroups(); });
  document.addEventListener("keydown", (event) => {
    const open = event.key === "Escape" && groups.find((group) => group.open);
    if (open) { closeGroups(); open.querySelector("summary").focus(); }
  });
}
