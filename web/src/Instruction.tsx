export function Instruction({ lines, line }: { lines: string[]; line: number }) {
  return (
    <pre className="listing active-code">
      {lines.map((l, i) => (
        <span key={i} aria-current={i === line ? "step" : undefined}>
          <b>{i === line ? "▶" : i + 1}</b>
          {l}
        </span>
      ))}
    </pre>
  )
}
