'use client'

import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
} from '@hello-pangea/dnd'
import { LeadCard } from './lead-card'
import { StageBadge } from '@/components/ui/badge'
import { STAGE_ORDER } from '@/lib/constants'
import type { Lead, LeadStage } from '@/lib/types'

interface LeadKanbanProps {
  leads: Lead[]
  assigneeName: (id?: string) => string | undefined
  onCardClick: (lead: Lead) => void
  onStageChange: (lead: Lead, stage: LeadStage) => void
  selectMode: boolean
  selectedIds: Set<string>
  onToggleSelect: (id: string) => void
}

export function LeadKanban({
  leads,
  assigneeName,
  onCardClick,
  onStageChange,
  selectMode,
  selectedIds,
  onToggleSelect,
}: LeadKanbanProps) {
  const byStage = (stage: LeadStage) => leads.filter((l) => l.stage === stage)

  function onDragEnd(result: DropResult) {
    const { destination, draggableId, source } = result
    if (!destination) return
    if (destination.droppableId === source.droppableId) return
    const lead = leads.find((l) => l.id === draggableId)
    if (!lead) return
    onStageChange(lead, destination.droppableId as LeadStage)
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      {/* Mobile: horizontal snap, one column at a time. Desktop: 6-column grid. */}
      <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible lg:grid-cols-6">
        {STAGE_ORDER.map((stage) => {
          const columnLeads = byStage(stage)
          return (
            <Droppable droppableId={stage} key={stage}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex w-[85vw] shrink-0 snap-center flex-col rounded-xl border border-[--border] bg-[--surface] p-2 md:w-auto ${
                    snapshot.isDraggingOver ? 'ring-1 ring-[--blue]' : ''
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between px-1">
                    <StageBadge stage={stage} />
                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[11px] font-semibold text-[--text-muted]">
                      {columnLeads.length}
                    </span>
                  </div>

                  <div className="flex min-h-[40px] flex-col gap-2">
                    {columnLeads.map((lead, index) => (
                      <Draggable
                        draggableId={lead.id}
                        index={index}
                        key={lead.id}
                        isDragDisabled={selectMode}
                      >
                        {(dragProvided, dragSnapshot) => (
                          <div
                            ref={dragProvided.innerRef}
                            {...dragProvided.draggableProps}
                            {...dragProvided.dragHandleProps}
                          >
                            <LeadCard
                              lead={lead}
                              assigneeName={assigneeName(lead.assigned_to)}
                              onClick={() => onCardClick(lead)}
                              selectMode={selectMode}
                              selected={selectedIds.has(lead.id)}
                              onToggleSelect={() => onToggleSelect(lead.id)}
                              dragging={dragSnapshot.isDragging}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    {columnLeads.length === 0 ? (
                      <p className="px-1 py-4 text-center text-[11.5px] text-[--text-faint]">
                        Geen leads
                      </p>
                    ) : null}
                  </div>
                </div>
              )}
            </Droppable>
          )
        })}
      </div>
    </DragDropContext>
  )
}
