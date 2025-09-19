import { Tooltip, Chip, Box } from "@mui/material";
interface IChipList {
  tags: { id: number; key: string }[];
  className?: string;
}

const ChipList: React.FC<IChipList> = ({ tags, className }) => {
  if (!tags || tags.length === 0) {
    return null;
  }
  const showTooltip = tags.length > 3;
  const displayedTags = tags.slice(0, 3);

  const tooltipContent = (
    <>
      {tags.map((item) => (
        <Chip key={item.id} label={item.key} className="chip_item_hovered" />
      ))}
    </>
  );

  return (
    <Tooltip
      className={className}
      title={showTooltip ? tooltipContent : null}
      placement="top-start"
      componentsProps={{
        tooltip: {
          sx: {
            bgcolor: "#ededed",
            border: "1px solid #d6d4d4",
          },
        },
      }}
    >
      <Box>
        {displayedTags.map((item) => (
          <Chip key={item.id} label={item.key} />
        ))}
        {showTooltip && " ..."}
      </Box>
    </Tooltip>
  );
};

export default ChipList;
