import React, { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import api from '../api/axios';
import { GripVertical, Trash2 } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

const SortableItem = ({ id, customer, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  const handleDeleteClick = (e) => {
    // Prevent drag start
    e.preventDefault();
    e.stopPropagation();
    onDelete(id);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 mb-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow group relative"
      {...attributes}
      {...listeners}
    >
      <div className="flex justify-between items-start">
        <div>
          <h4 className="font-semibold text-slate-800">{customer.companyName}</h4>
          <p className="text-sm text-slate-500">{customer.contactName}</p>
        </div>
        {/* Grip Handle */}
        <div className="text-slate-300 group-hover:text-slate-400">
          <GripVertical size={16} />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span>{customer.email}</span>

        {/* Delete Button - Visible on Group Hover */}
        <button
          onPointerDown={(e) =>
            e.stopPropagation()
          } /* Crucial for dnd-kit to ignore this as a drag handle */
          onClick={handleDeleteClick}
          className="text-slate-300 hover:text-red-500 transition-colors p-1 opacity-100 md:opacity-0 group-hover:opacity-100"
          title="Sil"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};

const DroppableColumn = ({ id, title, items, onDeleteItem, onConvertToProject }) => {
  const { setNodeRef } = useSortable({ id });

  const getThemeColor = (statusId) => {
    switch (statusId) {
      case 'POTENTIAL':
        return 'emerald';
      case 'CONTACTED':
        return 'violet';
      case 'PROPOSAL':
        return 'amber';
      case 'CLOSED':
        return 'blue';
      default:
        return 'slate';
    }
  };
  const color = getThemeColor(id);

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 min-w-[300px] bg-slate-50/50 rounded-xl flex flex-col h-full border-t-4 border-${color}-500 shadow-sm`}
    >
      <div className={`p-4 border-b border-${color}-100 bg-${color}-50/30`}>
        <h3 className={`font-bold text-${color}-700 flex justify-between items-center`}>
          {title}
          <div className="flex items-center gap-2">
            <span className={`bg-${color}-200 text-${color}-800 text-xs px-2 py-1 rounded-full`}>
              {items?.length || 0}
            </span>
            {id === 'CLOSED' && items?.length > 0 && (
              <button
                onClick={() => onConvertToProject?.(items[0])}
                className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs px-2 py-1 rounded-full font-medium transition-colors"
                title="Proje Dönüştür"
              >
                Proje Dönüştür
              </button>
            )}
          </div>
        </h3>
      </div>

      <SortableContext
        id={id}
        items={(items || []).map((i) => i.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex-1 p-4 overflow-y-auto min-h-[100px]">
          {(items || []).map((customer) => (
            <SortableItem
              key={customer.id}
              id={customer.id}
              customer={customer}
              onDelete={onDeleteItem}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  );
};

const KanbanBoard = () => {
  const [columns, setColumns] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8
      }
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  );

  const fetchKanbanData = async () => {
    try {
      const res = await api.get('/api/funnel');
      setColumns(res.data.data || res.data);
      setIsLoading(false);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchKanbanData();
  }, []);

  const handleDeleteCustomer = async (customerId) => {
    if (window.confirm('Bu kaydı silmek istediğinize emin misiniz?')) {
      // Optimistic Update
      // Find container
      const findContainer = (id) =>
        Object.keys(columns).find((key) => columns[key].items.find((item) => item.id === id));
      const containerId = findContainer(customerId);

      if (containerId) {
        const newItems = columns[containerId].items.filter((i) => i.id !== customerId);
        setColumns({
          ...columns,
          [containerId]: { ...columns[containerId], items: newItems }
        });

        try {
          await api.delete(`/api/customers/${customerId}`);
        } catch (error) {
          console.error('Delete failed', error);
          alert('Silme işlemi başarısız oldu.');
          fetchKanbanData(); // Revert
        }
      }
    }
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    // Find source container (helper function)
    const findContainer = (id) => {
      if (columns[id]) return id; // It's a column
      return Object.keys(columns).find((key) => columns[key].items.find((item) => item.id === id));
    };

    // --- Standard Drag Logic ---
    const sourceContainer = findContainer(activeId);
    const destContainer = findContainer(overId);

    if (!sourceContainer || !destContainer) return;

    // If containers are different, move the item
    if (sourceContainer !== destContainer) {
      const sourceItems = [...columns[sourceContainer].items];
      const destItems = [...columns[destContainer].items];

      const itemIndex = sourceItems.findIndex((i) => i.id === activeId);
      const [movedItem] = sourceItems.splice(itemIndex, 1);

      // Update status of moved item locally first
      movedItem.leadStatus = destContainer;
      destItems.push(movedItem);

      setColumns({
        ...columns,
        [sourceContainer]: { ...columns[sourceContainer], items: sourceItems },
        [destContainer]: { ...columns[destContainer], items: destItems }
      });

      // API Call
      try {
        await api.put(`/api/funnel/${activeId}/stage`, { status: destContainer });
      } catch (error) {
        console.error('Failed to update status', error);
        fetchKanbanData(); // Revert on error
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-100px)] gap-6 overflow-x-auto pb-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex-1 min-w-[300px] space-y-4">
            <Skeleton className="h-12 w-full rounded-xl" />
            <div className="space-y-3">
              {[1, 2, 3].map((j) => (
                <Skeleton key={j} className="h-24 w-full rounded-lg" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  const activeItem = activeId
    ? Object.values(columns)
      .flatMap((col) => col.items)
      .find((i) => i.id === activeId)
    : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-[calc(100vh-100px)] gap-6 overflow-x-auto pb-4">
        {Object.values(columns).map((column) => (
          <DroppableColumn
            key={column.id}
            id={column.id}
            title={column.title}
            items={column.items}
            onDeleteItem={handleDeleteCustomer}
          />
        ))}
      </div>

      <DragOverlay>
        {activeItem ? (
          <SortableItem id={activeItem.id} customer={activeItem} onDelete={() => { }} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default KanbanBoard;
