import type { ReactNode } from 'react';
import { BOARD, type BoardCell } from './board';
import { FlagIcon, StartIcon, SubjectIcon } from './icons';
import { SUBJECT_BY_ID } from './subjects';
import { initial, tokenColor } from './tokens';
import type { Player } from './types';

const MAX_TOKENS_PER_TILE = 3;

interface Occupant {
  player: Player;
  index: number;
}

interface BoardProps {
  players: Player[];
  positions: number[];
  currentIndex: number;
  /** Lo que va en el centro del tablero: mazos, dados y botón. */
  children: ReactNode;
}

export function Board({ players, positions, currentIndex, children }: BoardProps) {
  const byTile = new Map<number, Occupant[]>();
  players.forEach((player, index) => {
    const list = byTile.get(positions[index]) ?? [];
    list.push({ player, index });
    byTile.set(positions[index], list);
  });

  return (
    <section className="board-card" aria-label="Tablero">
      <div className="board">
        {BOARD.map((cell, i) => (
          <BoardTile
            key={i}
            number={i}
            cell={cell}
            occupants={byTile.get(i) ?? []}
            currentIndex={currentIndex}
          />
        ))}
        <div className="board-center">{children}</div>
      </div>
    </section>
  );
}

interface BoardTileProps {
  number: number;
  cell: BoardCell;
  occupants: Occupant[];
  currentIndex: number;
}

function BoardTile({ number, cell, occupants, currentIndex }: BoardTileProps) {
  const { tile } = cell;
  let className = 'tile';
  let background: string | undefined;
  let content: ReactNode;
  let label: string;

  if (tile.kind === 'subject') {
    const subject = SUBJECT_BY_ID[tile.subject];
    background = subject.color;
    content = <SubjectIcon subject={tile.subject} />;
    label = `Casilla ${number}: ${subject.name}`;
  } else if (tile.kind === 'start') {
    className += ' tile-start';
    content = (
      <>
        <StartIcon />
        <span className="tile-label">Salida</span>
      </>
    );
    label = 'Salida';
  } else {
    className += ' tile-goal';
    content = (
      <>
        <FlagIcon />
        <span className="tile-label">Meta</span>
      </>
    );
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
    <div
      className={className}
      style={{ gridRow: cell.row + 1, gridColumn: cell.col + 1, background }}
      title={names ? `${label} · ${names}` : label}
    >
      {content}
      {shown.length > 0 && (
        <div className="tile-tokens">
          {shown.map((o) => (
            <span
              key={o.player.id}
              className={o.index === currentIndex ? 'tile-token current' : 'tile-token'}
              style={{ background: tokenColor(o.index) }}
            >
              {initial(o.player.name)}
            </span>
          ))}
          {hiddenCount > 0 && <span className="tile-token more">+{hiddenCount}</span>}
        </div>
      )}
    </div>
  );
}
