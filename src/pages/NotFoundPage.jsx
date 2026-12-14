import { Link as RouterLink } from "react-router";
import { Heading, Center, Text, Link } from "@chakra-ui/react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import Head from "../components/Head";

export default function NotFoundPage() {
  return (
    <>
      <Head title="UH OH" />
      <Nav />
      <Center
        as="main"
        textAlign="center"
        flexDirection="column"
        gap={3}
        minH="50vh"
        px={4}
      >
        <Heading as="h2" size={{ base: "3xl", md: "4xl" }} fontFamily="mono">
          Oops. This page doesn&apos;t exist!
        </Heading>
        <Text>
          Try again with another page{" "}
          <span role="img" aria-label="cat coding">
            🐱‍💻
          </span>
        </Text>
        <Link
          asChild
          mt={2}
          fontWeight="semibold"
          color="facebook.500"
          _hover={{ textDecoration: "underline" }}
        >
          <RouterLink to="/">&larr; back to home</RouterLink>
        </Link>
      </Center>
      <Footer />
    </>
  );
}
