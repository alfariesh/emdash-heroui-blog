import { ListDataSource, type ListItem } from "nitro-ui-renderer";
import { useLayoutEffect, useState } from "react";

/**
 * A data source for `List` fed from React state. Rows whose `data` is unchanged (compared by reference) keep
 * their cell as it is, so build the data from cached query results.
 */
export function useListRows<Types>(
	types: ReadonlyArray<keyof Types & string>,
	rows: ReadonlyArray<ListItem<Types>>,
): ListDataSource<Types> {
	const [source] = useState(() => {
		const isSame = (before: { data: unknown }, after: { data: unknown }) => Object.is(before.data, after.data);
		const isContentEqualByType = Object.fromEntries(types.map((type) => [type, isSame])) as {
			[Type in keyof Types & string]?: typeof isSame;
		};
		const created = new ListDataSource<Types>({ isContentEqualByType });
		// Filled before the first render, so the list never shows an empty frame.
		created.replaceData(rows);
		return created;
	});

	useLayoutEffect(() => {
		source.replaceData(rows);
	}, [source, rows]);

	return source;
}
