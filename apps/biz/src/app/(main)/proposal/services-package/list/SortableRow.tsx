"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import React, { createContext, useContext } from "react";
import { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities";

// Create a context to pass listeners to the specific handle
const RowContext = createContext<{ listeners?: SyntheticListenerMap; isDragging?: boolean } | null>(null);
export function SortableRow({
  id,
  children,
  className
}: {
  id: string | number;
  children: React.ReactNode;
  className?: string;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <RowContext.Provider value={{ listeners, isDragging }}>
      <tr
        ref={setNodeRef}
        style={style}
        {...attributes}
        className={className}
      >
        {children}
      </tr>
    </RowContext.Provider>
  );
}
export function RowDragHandle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const context = useContext(RowContext);

  return (
    <div
      {...context?.listeners}
      className={className}
      style={{
        cursor: context?.isDragging ? "grabbing" : "grab",
        touchAction: "none",
      }}
    >
      {children}
    </div>
  );
}
