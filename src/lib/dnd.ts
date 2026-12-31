import {
  closestCorners,
  pointerWithin,
  type CollisionDetection,
} from "@dnd-kit/core";

export function preferCardThenColumn(columnIds: string[]): CollisionDetection {
  return (args) => {
    const pointerCollisions = pointerWithin(args);
    const collisions =
      pointerCollisions.length > 0 ? pointerCollisions : closestCorners(args);
    const card = collisions.find(
      (collision) => !columnIds.includes(String(collision.id)),
    );
    if (card) {
      return [card, ...collisions.filter((collision) => collision.id !== card.id)];
    }
    const column = collisions.find((collision) =>
      columnIds.includes(String(collision.id)),
    );
    return column ? [column] : collisions;
  };
}
