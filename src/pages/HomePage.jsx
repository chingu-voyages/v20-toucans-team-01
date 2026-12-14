import { useState } from "react";
import {
  SimpleGrid,
  Heading,
  Text,
  Box,
  VStack,
  Button,
  ButtonGroup,
} from "@chakra-ui/react";
import useRecipes from "../hooks/use-recipes";
import RecipePreview from "../components/RecipePreview";
import Nav from "../components/Nav";
import MealTypeGroup from "../components/MealTypeGroup";
import Footer from "../components/Footer";
import Head from "../components/Head";

const DIFFICULTIES = ["easy", "medium", "hard"];
const CATEGORIES = ["american", "greek", "japanese", "european", "korean"];

export default function HomePage() {
  const recipes = useRecipes();
  const featuredRecipeName = "pancakes";
  const [difficulty, setDifficulty] = useState();
  const [category, setCategory] = useState();
  const [type, setType] = useState();

  function getSelHandler(current, setter) {
    return function makeHandler(btnValue) {
      return function handler() {
        if (btnValue !== current) {
          setter(btnValue);
        } else {
          setter(undefined);
        }
      };
    };
  }

  const getDiffHandler = getSelHandler(difficulty, setDifficulty);
  const getCategHandler = getSelHandler(category, setCategory);
  const getTypeHandler = getSelHandler(type, setType);

  const featuredRecipe = recipes.find(
    (recipe) => recipe.title.toLowerCase() === featuredRecipeName,
  );

  return (
    <>
      <Head />

      <Nav isHome />

      <Box as="main" px={4}>
        <VStack as="section" gap={5}>
          <Heading
            as="h2"
            size={{ base: "3xl", md: "4xl" }}
            fontFamily="mono"
            textAlign="center"
          >
            Featured
          </Heading>
          <Text textAlign="center">
            Feeling hungry? Enjoy this recipe, curated weekly by a chef lead!
          </Text>
          <RecipePreview recipe={featuredRecipe} eager />

          <Heading
            as="h2"
            size={{ base: "3xl", md: "4xl" }}
            fontFamily="mono"
            textAlign="center"
          >
            Meal Type
          </Heading>
          <Text textAlign="center">
            Eating breakfast for dinner? We won&apos;t judge!
          </Text>
          <MealTypeGroup getTypeHandler={getTypeHandler} type={type} />

          <Heading
            as="h2"
            size={{ base: "3xl", md: "4xl" }}
            fontFamily="mono"
            textAlign="center"
          >
            Difficulty
          </Heading>
          <Text textAlign="center">
            Make choices based on your cooking skill
          </Text>
          <ButtonGroup gap={2}>
            {DIFFICULTIES.map((btnDiff) => {
              const isSelected = difficulty === btnDiff;
              return (
                <Button
                  type="button"
                  colorPalette="gray"
                  variant={isSelected ? "outline" : "subtle"}
                  aria-pressed={isSelected}
                  onClick={getDiffHandler(btnDiff)}
                  key={btnDiff}
                >
                  {btnDiff[0].toUpperCase() + btnDiff.substring(1)}
                </Button>
              );
            })}
          </ButtonGroup>

          <Heading
            as="h2"
            size={{ base: "3xl", md: "4xl" }}
            fontFamily="mono"
            textAlign="center"
          >
            Categories
          </Heading>
          <ButtonGroup
            gap={2}
            display="flex"
            flexWrap="wrap"
            justifyContent="center"
          >
            {CATEGORIES.map((btnCateg) => {
              const isSelected = category === btnCateg;
              return (
                <Button
                  type="button"
                  mb={2}
                  colorPalette="gray"
                  variant={isSelected ? "outline" : "subtle"}
                  aria-pressed={isSelected}
                  onClick={getCategHandler(btnCateg)}
                  key={btnCateg}
                >
                  {btnCateg[0].toUpperCase() + btnCateg.substring(1)}
                </Button>
              );
            })}
          </ButtonGroup>

          <SimpleGrid gap={10} columns={{ base: 1, md: 2, lg: 3 }} mb={5}>
            {recipes.map((recipe) => {
              const isVisible =
                (!type || type === recipe.type.toLowerCase()) &&
                (!difficulty ||
                  difficulty === recipe.difficulty.toLowerCase()) &&
                (!category || recipe.category?.toLowerCase() === category);

              return (
                <RecipePreview
                  display={isVisible ? "inline-block" : "none"}
                  key={recipe.slug}
                  recipe={recipe}
                />
              );
            })}
          </SimpleGrid>
        </VStack>
      </Box>

      <Footer />
    </>
  );
}
