import { Center, Text, Link } from "@chakra-ui/react";

export default function Footer() {
  return (
    <Center as="footer" my={4} px={2}>
      <Text textAlign="center" overflowWrap="break-word">
        © 2020 Copyright{" "}
        <Link
          href="https://github.com/chingu-voyages/v20-toucans-team-01"
          target="_blank"
          rel="noopener noreferrer"
          color="facebook.500"
        >
          Voyage 20 Toucans Team 01
        </Link>
      </Text>
    </Center>
  );
}
