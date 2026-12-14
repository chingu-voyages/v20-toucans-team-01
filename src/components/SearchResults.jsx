import { Link as RouterLink } from "react-router";
import { Box, Heading, List, Separator, Text, Link } from "@chakra-ui/react";

export default function SearchResults({ results, onSelect }) {
  return (
    <Box
      as="section"
      aria-label="search results for all recipes"
      position="absolute"
      zIndex={10}
      top="100%"
      right={0}
      mt={2}
      width={{ base: "16rem", md: "17.5rem" }}
      maxW="calc(100vw - 2rem)"
      maxH="70vh"
      overflowY="auto"
      boxShadow="rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.06) 0px 1px 2px 0px"
      borderWidth="1px"
      borderStyle="solid"
      borderColor="gray.300"
      borderRadius="0.25rem"
      bgColor="white"
      p={5}
    >
      <Heading
        as="h2"
        aria-live="polite"
        fontSize="lg"
        fontWeight="semibold"
        fontFamily="mono"
      >
        {results.length
          ? `${results.length} recipe${results.length > 1 ? "s" : ""} found!`
          : "Sorry, nothing but us crickets! 🦗"}
      </Heading>
      {results.length > 0 && (
        <>
          <Separator my={3} />
          <List.Root listStyle="none" gap={2}>
            {results.map(({ slug, title, type, difficulty, excerpt }) => (
              <List.Item key={slug} lineHeight={1.5}>
                <Link
                  asChild
                  fontWeight="semibold"
                  color="gray.800"
                  _hover={{
                    color: "facebook.500",
                    textDecoration: "underline",
                  }}
                >
                  <RouterLink
                    to={`/${type}/${difficulty}/${slug}`}
                    onClick={onSelect}
                  >
                    {title}
                  </RouterLink>
                </Link>
                <Text fontSize="sm" color="gray.600">
                  {excerpt}
                </Text>
              </List.Item>
            ))}
          </List.Root>
        </>
      )}
    </Box>
  );
}
