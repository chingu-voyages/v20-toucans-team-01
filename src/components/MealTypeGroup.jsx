import { SimpleGrid } from "@chakra-ui/react";
import { mealTypeImages } from "virtual:recipes-data";
import MealTypeBtn from "./MealTypeBtn";

const MEAL_TYPES = ["breakfast", "brunch", "lunch", "dinner"];

export default function MealTypeGroup({ getTypeHandler, type }) {
  return (
    <SimpleGrid gap={{ base: 4, md: 10 }} columns={{ base: 2, md: 4 }} mb={5}>
      {MEAL_TYPES.map((btnType) => (
        <MealTypeBtn
          key={btnType}
          btnType={btnType}
          getTypeHandler={getTypeHandler}
          type={type}
          image={mealTypeImages[btnType]}
        />
      ))}
    </SimpleGrid>
  );
}
