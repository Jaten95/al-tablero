import type { CSSProperties } from 'react';
import { BOARD, BOARD_COLS, type BoardCell } from './board';
import { SUBJECTS, SUBJECT_BY_ID } from './subjects';
import { initial, tokenColor } from './tokens';
import type { Player } from './types';

const MAX_TOKENS_PER_TILE = 4;

interface Occupant {
  player: Player;
  index: number;
}

interface BoardProps {
  players: Player[];
  positions: number[];
  currentIndex: number;
}

export function Board({ players, positions, currentIndex }: BoardProps) {
  const byTile = new Map<number, Occupant[]>();
  players.forEach((player, index) => {
    const list = byTile.get(positions[index]) ?? [];
    list.push({ player, index });
    byTile.set(positions[index], list);
  });

  return (
    <section className="board-wrap" aria-label="Tablero">
      <div className="board" style={{ gridTemplateColumns: `repeat(${BOARD_COLS}, 1fr)` }}>
        {BOARD.map((cell, i) => (
          <BoardTile
            key={i}
            cell={cell}
            occupants={byTile.get(i) ?? []}
            currentIndex={currentIndex}
          />
        ))}
      </div>

      <ul className="legend" aria-label="Materias">
        {SUBJECTS.map((s) => (
          <li key={s.id}>
            <span className="swatch" style={{ background: s.color }} aria-hidden="true">
              {s.icon}
            </span>
            {s.name}
          </li>
        ))}
      </ul>
    </section>
  );
}

interface BoardTileProps {
  cell: BoardCell;
  occupants: Occupant[];
  currentIndex: number;
}

function BoardTile({ cell, occupants, currentIndex }: BoardTileProps) {
  const { tile } = cell;
  const style: CSSProperties = { gridRow: cell.row + 1, gridColumn: cell.col + 1 };
  let className = 'tile';
  let content;
  let label: string;

  if (tile.kind === 'subject') {
    const subject = SUBJECT_BY_ID[tile.subject];
    style.background = subject.color;
    style.color = subject.textColor;
    content = (
      <span className="tile-icon" aria-hidden="true">
        {subject.icon}
      </span>
    );
    label = subject.name;
  } else if (tile.kind === 'start') {
    className += ' tile-start';
    content = <span className="tile-text">SALIDA</span>;
    label = 'Salida';
  } else {
    className += ' tile-goal';
    content = <span className="tile-text">META</span>;
    label = 'Meta';
  }

  // El jugador de turno va primero para que siempre se vea su ficha.
  const sorted = [...occupants].sort(
    (a, b) => Number(b.index === currentIndex) - Number(a.index === currentIndex),
  );
  const shown =
    sorted.length > MAX_TOKENS_PER_TILE ? sorted.slice(0, MAX_TOKENS_PER_TILE - 1) : sorted;
  const hiddenCount = sorted.length - shown.length;
  const names = occupants.map((o) => o.player.name).join(', ');

  return (
    <div className={className} style={style} title={names ? `${label}: ${names}` : label}>
      {content}
      {shown.length > 0 && (
        <div className="tokens">
          {shown.map((o) => (
            <span
              key={o.player.id}
              className={o.index === currentIndex ? 'token current' : 'token'}
              style={{ background: tokenColor(o.index) }}
            >
              {initial(o.player.name)}
            </span>
          ))}
          {hiddenCount > 0 && <span className="token token-more">+{hiddenCount}</span>}
        </div>
      )}
    </div>
  );
}
