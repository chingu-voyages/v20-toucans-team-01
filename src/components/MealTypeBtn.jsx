import { Button } from "@chakra-ui/react";

export default function MealTypeBtn({ btnType, image, type, getTypeHandler }) {
  const isCurSel = type === btnType;
  const label = btnType[0].toUpperCase() + btnType.substring(1);
  const photoBg = `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url("${image.srcWebp}")`;
  const lightBg = `url("${image.tracedLight}")`;

  return (
    <Button
      type="button"
      variant="plain"
      aria-pressed={isCurSel}
      display="flex"
      alignItems="center"
      justifyContent="center"
      boxSize={{ base: "40vw", md: "20vw" }}
      maxW="64"
      maxH="64"
      borderRadius="md"
      border={isCurSel ? "0.15rem solid" : "none"}
      borderColor="gray.300"
      fontFamily="mono"
      fontSize="24px"
      fontWeight="bold"
      transition="none"
      css={{
        backgroundImage: isCurSel ? lightBg : photoBg,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        color: isCurSel ? "black" : "white",
        textShadow: isCurSel
          ? "none"
          : "rgba(0, 0, 0, 0.16) 0px 0.125rem 0.5rem",
        "&:hover": {
          color: "black",
          textShadow: "none",
          backgroundImage: lightBg,
        },
      }}
      onClick={getTypeHandler(btnType)}
    >
      {label}
    </Button>
  );
}
