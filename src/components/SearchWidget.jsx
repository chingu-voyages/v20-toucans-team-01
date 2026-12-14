import { useMemo, useState } from "react";
import lunr from "lunr";
import { Stack, InputGroup, Input, Icon } from "@chakra-ui/react";
import { MdSearch } from "react-icons/md";
import { lunrData } from "virtual:recipes-data";
import SearchResults from "./SearchResults";

export default function SearchWidget() {
  const [value, setValue] = useState("");
  const [results, setResults] = useState([]);

  const index = useMemo(() => lunr.Index.load(lunrData.index), []);
  const { store } = lunrData;

  const handleChange = (e) => {
    const query = e.target.value || "";
    setValue(query);
    if (!query.trim().length) {
      setResults([]);
      return;
    }

    const keywords = query.trim().replace(/\*/g, "").toLowerCase().split(/\s+/);

    if (keywords[keywords.length - 1].length < 2) {
      return;
    }

    let andSearch = [];
    keywords
      .filter((el) => el.length > 1)
      .forEach((el, i) => {
        const keywordSearch = index
          .query(function queryLunr(q) {
            q.term(el, {
              editDistance: el.length > 5 ? 1 : 0,
            });
            q.term(el, {
              wildcard:
                lunr.Query.wildcard.LEADING | lunr.Query.wildcard.TRAILING,
            });
          })
          .map(({ ref }) => ({
            slug: ref,
            ...store[ref],
          }));

        andSearch =
          i > 0
            ? andSearch.filter((x) =>
                keywordSearch.some((item) => item.slug === x.slug),
              )
            : keywordSearch;
      });

    setResults(andSearch);
  };

  const handleSelect = () => {
    setValue("");
    setResults([]);
  };

  return (
    <Stack
      position="relative"
      gap={2}
      w={{ base: "48%", md: "17.5rem" }}
      mr={6}
    >
      <InputGroup
        role="search"
        startElement={
          <Icon as={MdSearch} color="gray.400" aria-hidden="true" />
        }
      >
        <Input
          color="black"
          type="search"
          placeholder="Find recipes"
          aria-label="Find recipes"
          value={value}
          onChange={handleChange}
        />
      </InputGroup>
      {value.trim().length > 1 && (
        <SearchResults results={results} onSelect={handleSelect} />
      )}
    </Stack>
  );
}
