import { Link as RouterLink } from "react-router";
import { Link, Box, Image } from "@chakra-ui/react";

export default function RecipePreview({ recipe, eager = false, ...props }) {
  if (!recipe) {
    return null;
  }

  const { title, slug, type, difficulty, image } = recipe;

  return (
    <Link
      asChild
      borderRadius="10px"
      display="inline-block"
      overflow="hidden"
      {...props}
    >
      <RouterLink to={`/${type}/${difficulty}/${slug}`} aria-label={title}>
        <Box
          as="picture"
          display="block"
          boxSize="64"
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
          <source srcSet={image.thumbWebp} type="image/webp" />
          <Image
            src={image.thumbFallback}
            alt={`Cooked ${title}`}
            width={256}
            height={256}
            boxSize="100%"
            objectFit="cover"
            loading={eager ? "eager" : "lazy"}
            decoding="async"
          />
        </Box>
      </RouterLink>
    </Link>
  );
}
