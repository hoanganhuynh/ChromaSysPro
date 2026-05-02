import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useState } from 'react'
import { Wand2, Download } from 'lucide-react'
import { useColorStore } from '../../store/useColorStore'
import { ALL_ROLES, ROLE_LABELS, type ColorRole } from '../../types/color'
import type { PaletteColor } from '../../types/color'
import { cn } from '../../lib/utils/cn'
import { useDraggable, useDroppable } from '@dnd-kit/core'

function DraggableSwatch({ color }: { color: PaletteColor }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: color.id })
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={cn(
        'flex cursor-grab items-center gap-2 rounded-lg shadow-border border-0 bg-white px-3 py-2 text-xs transition-all active:cursor-grabbing',
        isDragging ? 'opacity-40' : 'hover:bg-[var(--color-surface-2)]'
      )}
    >
      <div
        className="h-5 w-5 shrink-0 rounded-md"
        style={{ backgroundColor: color.hex }}
      />
      <div className="min-w-0">
        <p className="truncate font-medium text-[var(--color-text-1)]">{color.label}</p>
        <p className="truncate font-mono text-[var(--color-text-3)]">{color.hex}</p>
      </div>
    </div>
  )
}

function RoleSlot({
  role,
  assignedColor,
  onUnassign,
}: {
  role: ColorRole
  assignedColor: PaletteColor | null
  onUnassign: (role: ColorRole) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `role-${role}` })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex items-center gap-3 rounded-lg p-3 transition-all',
        isOver
          ? 'shadow-[0_0_0_2px_#171717] bg-[var(--color-surface-3)]'
          : assignedColor
          ? 'shadow-border border-0 bg-white'
          : 'border border-dashed border-[var(--color-border)] bg-transparent'
      )}
    >
      <div className="w-28 shrink-0">
        <p className="text-sm font-semibold text-[var(--color-text-1)]">{ROLE_LABELS[role]}</p>
      </div>

      {assignedColor ? (
        <div className="flex flex-1 items-center gap-2">
          <div
            className="h-8 w-8 shrink-0 rounded-lg shadow-border"
            style={{ backgroundColor: assignedColor.hex }}
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-[var(--color-text-1)]">{assignedColor.label}</p>
            <p className="font-mono text-xs text-[var(--color-text-3)]">{assignedColor.hex}</p>
          </div>
          <button
            onClick={() => onUnassign(role)}
            className="ml-auto text-xs text-[var(--color-text-3)] hover:text-[#e00] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
          >
            ✕
          </button>
        </div>
      ) : (
        <p className="flex-1 text-xs text-[var(--color-text-3)]">Drop a color here</p>
      )}
    </div>
  )
}

export function Step4Panel() {
  const palette = useColorStore(s => s.palette)
  const roleAssignments = useColorStore(s => s.roleAssignments)
  const assignRole = useColorStore(s => s.assignRole)
  const unassignRole = useColorStore(s => s.unassignRole)
  const autoAssignRoles = useColorStore(s => s.autoAssignRoles)
  const openExport = useColorStore(s => s.openExport)
  const markStepComplete = useColorStore(s => s.markStepComplete)

  const [draggingColor, setDraggingColor] = useState<PaletteColor | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  function handleDragStart(event: DragStartEvent) {
    const color = palette.find(c => c.id === event.active.id)
    setDraggingColor(color ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    setDraggingColor(null)
    const { active, over } = event
    if (!over) return
    const roleStr = String(over.id).replace('role-', '') as ColorRole
    if (ALL_ROLES.includes(roleStr)) {
      assignRole(String(active.id), roleStr)
      markStepComplete(4)
    }
  }

  const assignedIds = new Set(Object.values(roleAssignments).filter(Boolean))

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex h-full flex-col gap-4 overflow-hidden p-4 sm:p-6 md:flex-row md:gap-6">
        {/* Left: Unassigned palette */}
        <div className="flex w-full shrink-0 flex-col gap-3 md:w-56" data-tour="role-palette">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-3)]">
            Palette ({palette.length})
          </h3>
          <p className="text-xs text-[var(--color-text-3)]">Drag colors to assign roles →</p>
          <div className="flex flex-col gap-2 overflow-y-auto">
            {palette.map(color => (
              <DraggableSwatch key={color.id} color={color} />
            ))}
          </div>
        </div>

        {/* Right: Role slots */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto">
          <div className="flex items-center gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-3)]">
              Semantic Roles
            </h3>
            <button
              onClick={autoAssignRoles}
              className="flex items-center gap-1.5 rounded-lg border-0 shadow-border bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-text-2)] transition-colors hover:bg-[var(--color-surface-2)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
            >
              <Wand2 size={12} />
              Auto-assign
            </button>
            <span className="ml-auto text-xs text-[var(--color-text-3)]">
              {assignedIds.size} / {ALL_ROLES.length} assigned
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 lg:grid-cols-2" data-tour="role-board">
            {ALL_ROLES.map(role => {
              const colorId = roleAssignments[role]
              const color = colorId ? palette.find(c => c.id === colorId) ?? null : null
              return (
                <RoleSlot
                  key={role}
                  role={role}
                  assignedColor={color}
                  onUnassign={unassignRole}
                />
              )
            })}
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={openExport}
              className="flex items-center gap-2 rounded-lg bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
            >
              <Download size={15} />
              Export Palette
            </button>
          </div>
        </div>
      </div>

      <DragOverlay>
        {draggingColor ? (
          <div className="flex cursor-grabbing items-center gap-2 rounded-lg shadow-border bg-white px-3 py-2 card-shadow">
            <div
              className="h-5 w-5 shrink-0 rounded-md"
              style={{ backgroundColor: draggingColor.hex }}
            />
            <span className="text-xs font-medium text-[var(--color-text-1)]">{draggingColor.label}</span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
