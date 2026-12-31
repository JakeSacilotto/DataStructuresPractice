import {
  Bookmark,
  ChevronRight,
  CheckCheck,
  CloudOff,
  Search,
  Settings2,
  PanelLeft,
  X,
  LayoutDashboard,
  NotebookTabs,
  SquarePen,
  ArrowUpRight,
  Keyboard,
  Menu,
} from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom"
import { topics } from "./content/catalog"
import { sheets, sorts } from "./content/sheets"
import { activeLesson } from "./content/lessons"
import { useStudy } from "./storage"

export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    node.querySelector("input")?.focus()
    return () => node.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label={title}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal-body">
        <header>
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

function SearchBox({ close }: { close: () => void }) {
  const [query, set] = useState("")
  const nav = useNavigate()
  const entries = [
    ...topics.flatMap((t) => [
      { name: t.name, detail: "Topic guide", url: "/topics/" + t.id },
      ...t.concepts.map((c, i) => ({
        name: c.name,
        detail: t.name,
        url: c.lesson ? "/learn/" + c.lesson + "/notes" : "/topics/" + t.id + "#c" + i,
      })),
    ]),
    ...sheets.map(({ name, id }) => ({
      name,
      detail: "Cheat sheets",
      url: "/cheat-sheets/" + id,
    })),
    ...sorts.map(({ name, id }) => ({
      name,
      detail: "Sorting cheat sheet",
      url: "/cheat-sheets/sorting#" + id,
    })),
  ]
  const matches = entries.filter((e) =>
    (e.name + " " + e.detail).toLowerCase().includes(query.toLowerCase().trim()),
  )
  return (
    <>
      <input
        className="field"
        placeholder="Find a topic or lesson…"
        aria-label="Find a topic or lesson"
        value={query}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && matches[0]) {
            nav(matches[0].url)
            close()
          }
        }}
      />
      <div className="results">
        {matches.map((m) => (
          <Link key={m.url} onClick={close} to={m.url}>
            <span>
              {m.name}
              <small>{m.detail}</small>
            </span>
            <ArrowUpRight size={16} />
          </Link>
        ))}
        {!matches.length && <p>No results. Try “tree” or “sort”.</p>}
      </div>
    </>
  )
}

function Settings({ close }: { close: () => void }) {
  const { progress, save } = useStudy()
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        save({ name: String(new FormData(e.currentTarget).get("name")).trim() || "Learner" })
        close()
      }}
    >
      <label>
        Profile name
        <input className="field" name="name" defaultValue={progress.name || "Learner"} maxLength={28} />
      </label>
      <p>
        Your lessons, attempts and bookmarks stay in this browser on this device. Clearing site data
        deletes your progress.
      </p>
      <button
        type="button"
        className="secondary"
        onClick={() => {
          const url = URL.createObjectURL(
            new Blob([JSON.stringify({ version: 1, progress }, null, 2)], { type: "application/json" }),
          )
          const a = document.createElement("a")
          a.href = url
          a.download = "dsa-progress.json"
          a.click()
          URL.revokeObjectURL(url)
        }}
      >
        Export progress
      </button>{" "}
      <button className="primary">Save settings</button>
    </form>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const { progress, status } = useStudy()
  const lesson = activeLesson(progress.lesson)
  const location = useLocation()
  const [dialog, setDialog] = useState("")
  const [hidden, hide] = useState(false)
  const [mobile, open] = useState(false)
  const close = () => setDialog("")
  useEffect(() => {
    open(false)
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "center" })
    else window.scrollTo(0, 0)
  }, [location])
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setDialog("Search")
      }
      if (e.key === "Escape") open(false)
    }
    window.addEventListener("keydown", keys)
    return () => window.removeEventListener("keydown", keys)
  }, [])
  return (
    <div className={"shell" + (hidden ? " collapsed" : "") + (mobile ? " mobile-open" : "")}>
      {mobile && <button className="scrim" onClick={() => open(false)} aria-label="Dismiss menu" />}
      <aside>
        <Link to="/" className="brand">
          <img src="/mark.svg" alt="" width="34" />
          DSA Practice
        </Link>
        <nav>
          <NavLink to="/">
            <LayoutDashboard />
            Dashboard
          </NavLink>
          <NavLink to={"/learn/" + lesson.id + "/practice"}>
            <SquarePen />
            Practice
          </NavLink>
          <NavLink to="/cheat-sheets">
            <NotebookTabs />
            Cheat sheets
          </NavLink>
          <NavLink to="/bookmarks">
            <Bookmark />
            Bookmarks
            {progress.bookmarks.length > 0 && <span className="count">{progress.bookmarks.length}</span>}
          </NavLink>
          <hr />
          <div className="nav-title">Topics</div>
          {topics.map((t) => (
            <NavLink
              key={t.id}
              to={"/topics/" + t.id}
              className={({ isActive }) =>
                isActive ||
                (t.id === lesson.topic &&
                  location.pathname.startsWith("/learn/") &&
                  !location.pathname.endsWith("practice"))
                  ? "active"
                  : ""
              }
            >
              <t.icon />
              {t.id === "complexity" ? "Complexity Theory" : t.name}
              <ChevronRight className="chev" />
            </NavLink>
          ))}
        </nav>
        <div className="side-end">
          <button onClick={() => setDialog("Keyboard shortcuts")}>
            <Keyboard />
            Keyboard shortcuts
          </button>
          <button onClick={() => setDialog("Settings")}>
            <Settings2 />
            Settings
          </button>
        </div>
      </aside>
      <div className="workspace">
        <div className="topbar">
          <button aria-label="Toggle sidebar" className="icon desktop" onClick={() => hide(!hidden)}>
            <PanelLeft />
          </button>
          <button aria-label="Open menu" className="icon mobile" onClick={() => open(true)}>
            <Menu />
          </button>
          <i className="separator" />
          <button className="search" onClick={() => setDialog("Search")}>
            <Search size={18} />
            <span>Search topics and lessons...</span>
            <kbd>Ctrl K</kbd>
          </button>
          <div className="status" title="Progress is stored in this browser">
            {status === "Session only" ? <CloudOff /> : <CheckCheck />}
            <span>{status}</span>
          </div>
          <button
            className="avatar"
            aria-label="Profile settings"
            title={progress.name || "Learner"}
            onClick={() => setDialog("Settings")}
          >
            {(progress.name || "Learner")[0].toUpperCase()}
          </button>
        </div>
        <main>{children}</main>
      </div>
      {dialog && (
        <Modal key={dialog} title={dialog} close={close}>
          {dialog === "Search" ? (
            <SearchBox close={close} />
          ) : dialog === "Settings" ? (
            <Settings close={close} />
          ) : (
            <div className="shortcuts">
              {[
                ["Ctrl / ⌘ + K", "Search the library"],
                ["Esc", "Close a dialog or menu"],
                ["Space", "Play or pause a visualization"],
                ["← / →", "Step through a visualization"],
              ].map(([k, d]) => (
                <p key={k}>
                  <kbd>{k}</kbd> {d}
                </p>
              ))}
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
