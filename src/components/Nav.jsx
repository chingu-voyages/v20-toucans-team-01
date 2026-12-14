import { Heading, Flex, Link } from "@chakra-ui/react";
import { Link as RouterLink } from "react-router";
import SearchWidget from "./SearchWidget";

const Nav = ({ isHome }) => {
  const brandHeading = (
    <Heading
      as="h1"
      color="facebook.500"
      size={{ base: "xl", md: "2xl" }}
      fontWeight="700"
      fontFamily='"Roboto Slab", monospace'
      whiteSpace="nowrap"
    >
      toucan recipes
    </Heading>
  );

  return (
    <Flex
      as="nav"
      align="center"
      justify="space-between"
      maxW="1280px"
      m="1.5rem auto"
    >
      <Flex align="center" mr={5} ml={6}>
        {isHome ? (
          brandHeading
        ) : (
          <Link asChild _hover={{ textDecoration: "none" }}>
            <RouterLink to="/">{brandHeading}</RouterLink>
          </Link>
        )}
      </Flex>

      <SearchWidget />
    </Flex>
  );
};

export default Nav;
