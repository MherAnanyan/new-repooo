import { editSliderOrdering, IEventSlideDetails } from "store/slices/slider";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import {
  Box,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardMedia,
} from "@mui/material";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useState } from "react";
import { Edit, RemoveCircle } from "@mui/icons-material";
import ButtonLoader from "shared/ui/ButtonLoader";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import toast from "react-hot-toast";
import { ERequestStatus } from "store/enums";
import { useSelector } from "react-redux";
import { selectCurrentLanguage } from "store/slices/common";
import AlertDialog from "shared/components/alertDialog";
import ValueLabel from "shared/components/ValueKey";
import { IMAGES_API_URL } from "../../performance/data/constants";

const ImageList = ({
  list,
  onAddEdit,
  onRemove,
}: {
  list: IEventSlideDetails[];
  onAddEdit: (id: number) => void;
  onRemove: (id: number) => void;
}) => {
  const dispatch = useAsyncDispatch();
  const [items, setItems] = useState<IEventSlideDetails[]>([]);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event) => {
    const old_list = JSON.parse(JSON.stringify(items));
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over.id);

      const new_array = arrayMove(items, oldIndex, newIndex).map((i, index) => {
        return {
          ...i,
          order: index + 1,
        };
      });

      setItems(new_array);

      const request = new_array.map((i) => {
        return {
          id: i.id,
          order: i.order,
        };
      });

      const { meta } = await dispatch(
        editSliderOrdering({ ordering: request })
      );

      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        setItems(old_list);
        return;
      }

      toast.success("New ordering saved successfully");
    }
  };

  useEffect(() => {
    setItems(list);
  }, [list]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={items} strategy={horizontalListSortingStrategy}>
        <Box display="flex" mt={2} flexWrap={"wrap"}>
          {items.map((item) => (
            <SortableItem
              key={item.id}
              item={item}
              onAddEdit={onAddEdit}
              onRemove={onRemove}
            />
          ))}
        </Box>
      </SortableContext>
    </DndContext>
  );
};

const SortableItem = ({
  item,
  onAddEdit,
  onRemove,
}: {
  item: IEventSlideDetails;
  onAddEdit: (id: number) => void;
  onRemove: (id: number) => void;
}) => {
  const currentLanguage = useSelector(selectCurrentLanguage);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

  const currentEntry = item.entries.find(
    (i) => i.language_id === currentLanguage
  );

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: item.id,
      transition: {
        duration: 150,
        easing: "cubic-bezier(0.25, 1, 0.5, 1)",
      },
    });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    width: 300,
    marginRight: 20,
    marginBottom: 20,
  };

  const handleAddEdit = (id: number) => {
    onAddEdit(id);
  };

  const handleRemove = (id: number) => {
    onRemove(id);
  };

  return (
    <Card ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <CardHeader title={currentEntry?.title} />
      <CardMedia
        component="img"
        image={`${IMAGES_API_URL}/${item.desktop_media_path}`}
        alt={currentEntry?.description}
        height={150}
      />
      <CardContent>
        <ValueLabel label={"Location"} value={currentEntry?.address} />
        <ValueLabel label={"Description"} value={currentEntry?.description} />
      </CardContent>
      <CardActions
        disableSpacing
        sx={{ display: "flex", flexDirection: "row-reverse" }}
      >
        <ButtonLoader
          size="small"
          variant="contained"
          onClick={() => handleAddEdit(item.id)}
        >
          <Edit />
        </ButtonLoader>{" "}
        <ButtonLoader
          size="small"
          sx={{ mr: 2 }}
          variant="contained"
          onClick={() => setDeleteModalOpen(true)}
        >
          <RemoveCircle />
        </ButtonLoader>
      </CardActions>
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={() => handleRemove(item.id)}
        textConfig={{
          title: "Slide Delete",
          description: undefined,
          messageTop: `Are you sure you want to delete slide?`,
        }}
      />
    </Card>
  );
};

export default ImageList;
