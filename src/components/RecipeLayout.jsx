import React, { useContext } from "react";
import { Box, Separator, Image } from "@chakra-ui/react";
import ImageContext from "../context/image-context";

export default function RecipeLayout({ children }) {
  const childArray = React.Children.toArray(children).filter(
    (el) => typeof el !== "string" || el.trim() !== "",
  );
  const sliceIndex = childArray.findIndex(
    (el) => React.isValidElement(el) && el.type === "ol",
  );
  const imageContext = useContext(ImageContext);
  const alt = imageContext?.alt ?? "";
  const image = imageContext?.image;

  return sliceIndex > 0 ? (
    <Box
      maxW="1280px"
      w="100%"
      px={6}
      css={{
        "& ul, & ol": {
          paddingLeft: "1.5rem",
          listStylePosition: "outside",
        },
        "& ul": {
          listStyleType: "disc",
        },
        "& ol": {
          listStyleType: "decimal",
        },
        "& li": {
          marginTop: "0.35rem",
        },
        "& h1, & h2, & h3": {
          fontFamily: "var(--chakra-fonts-mono)",
          fontSize: "1.5rem",
          fontWeight: 600,
          marginTop: "1rem",
          marginBottom: "0.5rem",
        },
        "& h3": {
          fontSize: "1.15rem",
        },
        "& a": {
          color: "blueviolet",
        },
      }}
    >
      {image && (
        <Box
          as="picture"
          display="block"
          float={{ md: "right" }}
          mx="auto"
          ml={{ md: 6 }}
          mt={{ base: 4, md: 0 }}
          mb={4}
          boxSize="320px"
          minW="320px"
          borderWidth="1px"
          borderStyle="solid"
          borderColor="gray.300"
          boxShadow="rgba(0,0,0,0.1) 0px 1px 3px 0px, rgba(0,0,0,0.06) 0px 1px 2px 0px"
          borderRadius="10px"
          overflow="hidden"
          bgSize="cover"
          bgPos="center"
          style={{ backgroundImage: `url("${image.blurDataURL}")` }}
        >
          <source srcSet={image.heroWebp} type="image/webp" />
          <Image
            src={image.heroFallback}
            alt={alt}
            width={320}
            height={320}
            boxSize="100%"
            objectFit="cover"
            decoding="async"
          />
        </Box>
      )}
      <Box>
        <h2>Ingredients</h2>
        {childArray.slice(0, sliceIndex)}
      </Box>
      <Separator my={5} css={{ clear: "both" }} />
      <Box>
        <h2>Steps</h2>
        {childArray.slice(sliceIndex)}
      </Box>
    </Box>
  ) : (
    <>{children}</>
  );
}
