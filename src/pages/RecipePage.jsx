import { Link as RouterLink, useParams } from "react-router";
import { MDXProvider } from "@mdx-js/react";
import { Link, VStack, Box, Heading, Tag, HStack } from "@chakra-ui/react";
import { IoMdTime } from "react-icons/io";
import { FaFlag } from "react-icons/fa";
import { GiChefToque } from "react-icons/gi";
import { recipes } from "virtual:recipes-data";
import { recipeComponents } from "virtual:recipe-components";
import RecipeLayout from "../components/RecipeLayout";
import Nav from "../components/Nav";
import ImageContext from "../context/image-context";
import Footer from "../components/Footer";
import Head from "../components/Head";
import NotFoundPage from "./NotFoundPage";

function capitalize(str) {
  return str ? str[0].toUpperCase() + str.substring(1) : "";
}

export default function RecipePage() {
  const { type, difficulty, slug } = useParams();
  const recipe = recipes.find(
    (item) =>
      item.slug === slug &&
      item.type === type &&
      item.difficulty === difficulty,
  );
  const MdxContent = recipe ? recipeComponents[recipe.slug] : null;

  if (!recipe || !MdxContent) {
    return <NotFoundPage />;
  }

  const { title, category, image } = recipe;

  return (
    <Box>
      <Nav />

      <Head title={`Cook ${title}`} />

      <VStack gap={4}>
        <Heading
          as="h2"
          px={5}
          size={{ base: "3xl", md: "4xl" }}
          fontFamily="mono"
          textAlign="center"
        >
          {title}
        </Heading>

        <HStack gap={2} flexWrap="wrap" justify="center">
          <Tag.Root size="md" variant="outline" colorPalette="red">
            <Tag.StartElement>
              <IoMdTime />
            </Tag.StartElement>
            <Tag.Label>{capitalize(recipe.type)}</Tag.Label>
          </Tag.Root>
          <Tag.Root size="md" variant="subtle" colorPalette="gray">
            <Tag.StartElement>
              <GiChefToque />
            </Tag.StartElement>
            <Tag.Label>{capitalize(recipe.difficulty)}</Tag.Label>
          </Tag.Root>
          {category && (
            <Tag.Root size="md" variant="solid" colorPalette="blue">
              <Tag.StartElement>
                <FaFlag />
              </Tag.StartElement>
              <Tag.Label>{capitalize(category)}</Tag.Label>
            </Tag.Root>
          )}
        </HStack>

        <Box mt={5} w="100%" display="flex" justifyContent="center">
          <MDXProvider components={{ RecipeLayout }}>
            <ImageContext.Provider
              value={{ alt: `${title} recipe image`, image }}
            >
              <MdxContent />
            </ImageContext.Provider>
          </MDXProvider>
        </Box>

        <Link
          asChild
          fontWeight="semibold"
          color="facebook.500"
          mb={5}
          _hover={{ textDecoration: "underline" }}
        >
          <RouterLink to="/">&larr; back to home</RouterLink>
        </Link>

        <Footer />
      </VStack>
    </Box>
  );
}
