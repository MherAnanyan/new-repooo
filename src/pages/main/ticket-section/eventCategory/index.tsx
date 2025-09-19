import { Edit, Remove } from "@mui/icons-material";
import {
  Box,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import AlertDialog from "shared/components/alertDialog";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import SharedDialog from "shared/ui/Dialog";
import { ELocalStorage, ERequestStatus } from "store/enums";
import {
  editEventCategoryOrdering,
  getEventCategories,
  removeEventCategory,
  selectEventCategories,
} from "store/slices/event";
import AddEditEventCategory from "./AddEditEventCategory";
import ButtonLoader from "shared/ui/ButtonLoader";
import { BasicTypography } from "shared/ui/Typography";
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
  useSortable,
} from "@dnd-kit/sortable";
import { IEventCategory } from "store/interface/event";
import { CSS } from "@dnd-kit/utilities";

const EventCategoryMain = () => {
  const dispatch = useAsyncDispatch();
  const items = useSelector(selectEventCategories);
  const [selectedMain, setSelectedMain] = useState<number | null>(null);
  const [selectedChild, setSelectedChild] = useState<number | null>(null);

  const [list, setList] = useState<IEventCategory[]>([]);

  const [addEditData, setAddEdit] = useState({
    open: false,
    is_main: false,
  });

  const [removeConfirmData, setRemoveConfirmData] = useState({
    open: false,
    is_main: false,
  });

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
    const old_list = JSON.parse(JSON.stringify(list));
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = list.findIndex((i) => i.id === active.id);
      const newIndex = list.findIndex((i) => i.id === over.id);

      const new_array = arrayMove(list, oldIndex, newIndex).map((i, index) => {
        return {
          ...i,
          order: index + 1,
        };
      });

      setList(new_array);

      const request = new_array.map((i) => {
        return {
          id: i.id,
          order: i.order,
        };
      });

      const { meta } = await dispatch(
        editEventCategoryOrdering({ ordering: request })
      );

      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        setList(old_list);
        return;
      }

      toast.success("New ordering saved successfully");
    }
  };

  const fetchData = useCallback(() => {
    dispatch(getEventCategories());
  }, [dispatch]);

  const handleEdit = (is_main: boolean) => {
    setAddEdit({ open: true, is_main });
  };

  const handleRemoveWarning = (is_main) => {
    setRemoveConfirmData({ open: true, is_main: is_main });
  };

  const handleRemove = async () => {
    const removable_id = removeConfirmData.is_main
      ? selectedMain
      : selectedChild;
    if (!removable_id) {
      return;
    }

    const { meta } = await dispatch(removeEventCategory(removable_id));

    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      return;
    }

    toast.success("Successfully removed");
    setRemoveConfirmData({ open: false, is_main: false });
    fetchData();
  };

  const handleAdd = () => {
    setSelectedMain(null);
    setSelectedChild(null);
    setAddEdit({ open: true, is_main: true });
  };

  const handleAddChild = () => {
    setSelectedChild(null);
    setAddEdit({ open: true, is_main: false });
  };

  const handleAddEditFinish = () => {
    toast.success("Successfully saved");
    setAddEdit({ open: false, is_main: false });
    fetchData();
  };

  const selectedData = useMemo(() => {
    return list.find((i) => i.id === selectedMain) || null;
  }, [list, selectedMain]);

  const selectedChildData = useMemo(() => {
    return selectedData?.children?.find((i) => i.id === selectedChild) || null;
  }, [selectedData?.children, selectedChild]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    setList(items);
  }, [items]);

  return (
    <Box>
      <Box py={4}>
        <Typography variant="h4">Event Categories</Typography>
      </Box>
      <Box display={"flex"} flexWrap={"wrap"} gap={4}>
        <Box>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={list}
              strategy={horizontalListSortingStrategy}
            >
              <Typography variant="h5">Main</Typography>
              <List sx={{ width: "300px", background: "background", mt: 2 }}>
                {list?.map((item) => {
                  return (
                    <BasicListItem
                      item={item}
                      key={item.id}
                      isMain={true}
                      active={selectedMain}
                      setActive={setSelectedMain}
                      handleEdit={handleEdit}
                      handleRemove={handleRemoveWarning}
                    />
                  );
                })}
                <ButtonLoader
                  sx={{ py: 1, width: "280px", ml: 1, mt: 2 }}
                  size="small"
                  type="submit"
                  variant="contained"
                  onClick={handleAdd}
                >
                  <BasicTypography title="Add Category" />
                </ButtonLoader>
              </List>
            </SortableContext>
          </DndContext>
        </Box>
        <Box>
          <Typography variant="h5">Secondary</Typography>
          <List sx={{ width: "300px", background: "background", mt: 2 }}>
            {selectedData?.children?.length ? (
              selectedData?.children?.map((item) => {
                return (
                  <BasicListItem
                    key={item.id}
                    item={item}
                    isMain={false}
                    active={selectedChild}
                    setActive={setSelectedChild}
                    handleEdit={handleEdit}
                    handleRemove={handleRemoveWarning}
                  />
                );
              })
            ) : (
              <ListItem>
                <ListItemText primary={"No children"} />
              </ListItem>
            )}
            <ButtonLoader
              sx={{ py: 1, width: "280px", ml: 1, mt: 2 }}
              size="small"
              type="submit"
              variant="contained"
              onClick={handleAddChild}
            >
              <BasicTypography title="Add Sub Category" />
            </ButtonLoader>
          </List>
        </Box>
      </Box>
      <AlertDialog
        variant="warning"
        open={removeConfirmData.open}
        setOpen={(value: boolean) =>
          setRemoveConfirmData({ open: value, is_main: false })
        }
        onSuccess={handleRemove}
        handleCloseCb={() =>
          setRemoveConfirmData({ open: false, is_main: false })
        }
        textConfig={{
          title: "Warning",
          description: undefined,
          messageTop: `Are you sure you want to remove this category?`,
        }}
      />
      <SharedDialog
        open={addEditData.open}
        setOpen={(state) => setAddEdit({ open: state, is_main: false })}
        handleCloseCb={() => setAddEdit({ open: false, is_main: false })}
        hasActions={false}
        textConfig={{
          title: "Event Category Details",
        }}
      >
        <AddEditEventCategory
          active={selectedData}
          active_child={selectedChildData}
          isMain={addEditData.is_main}
          onFinish={handleAddEditFinish}
          parent={selectedData?.id}
        />
      </SharedDialog>
    </Box>
  );
};

const BasicListItem = ({
  item,
  active,
  isMain,
  setActive,
  handleEdit,
  handleRemove,
}) => {
  const currentLang = localStorage.getItem(ELocalStorage.Language) || 1;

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
  };

  return (
    <ListItemButton
      selected={item.id === active}
      onClick={() => setActive(item?.id)}
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      <ListItem
        dense
        secondaryAction={
          <Box display={"flex"} gap={2}>
            <Box>
              <IconButton
                edge="end"
                aria-label="delete"
                onClick={() => handleEdit(isMain)}
              >
                <Edit />
              </IconButton>
            </Box>
            <Box>
              <IconButton
                edge="end"
                aria-label="delete"
                onClick={() => handleRemove(isMain)}
              >
                <Remove />
              </IconButton>
            </Box>
          </Box>
        }
      >
        <ListItemText primary={item.name[currentLang]} />
      </ListItem>
    </ListItemButton>
  );
};

export default EventCategoryMain;
