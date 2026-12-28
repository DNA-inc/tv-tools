export type KeyInformation = { keyCode?: number; code?: string };
export type KeyOption = { ignoreRtl?: boolean };

export interface Key {
	is<T extends KeyInformation>(event: T, { ignoreRtl }?: KeyOption): boolean;

	/**
	 * The key code and code string this key matches.
	 * `rtl` selects the right-to-left codes when this key defines them.
	 */
	toKeyInformation({ rtl }?: { rtl?: boolean }): KeyInformation;
}
