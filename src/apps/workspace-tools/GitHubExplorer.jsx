import { useState } from "react";
import "./GitHubExplorer.css";

const PAGE_SIZE = 5;
const GITHUB_API = "https://api.github.com";
const CACHE_KEY_PREFIX = "campspace.github.profile.";
const CACHE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function getCacheKey(login) {
  return `${CACHE_KEY_PREFIX}${login.toLowerCase()}`;
}

function readCachedProfile(login) {
  try {
    const saved = localStorage.getItem(getCacheKey(login));
    if (!saved) return null;

    const cache = JSON.parse(saved);
    const age = Date.now() - Number(cache.savedAt);

    if (
      !cache.profile ||
      !Number.isFinite(age) ||
      age < 0 ||
      age > CACHE_MAX_AGE_MS
    ) {
      localStorage.removeItem(getCacheKey(login));
      return null;
    }

    return {
      profile: cache.profile,
      repositories: Array.isArray(cache.repositories) ? cache.repositories : [],
      page: Number.isInteger(cache.page) && cache.page > 0 ? cache.page : 1,
      hasMore: Boolean(cache.hasMore),
      savedAt: cache.savedAt,
    };
  } catch {
    return null;
  }
}

function saveCachedProfile(login, profile, repositories, page, hasMore) {
  if (!profile) return;

  try {
    localStorage.setItem(
      getCacheKey(login),
      JSON.stringify({
        savedAt: Date.now(),
        profile,
        repositories,
        page,
        hasMore,
      })
    );
  } catch {
    // The feature still works when browser storage is full or unavailable.
  }
}

function getRetryTime(response) {
  const retryAfter = Number(response.headers?.get("retry-after"));
  if (Number.isFinite(retryAfter) && retryAfter > 0) {
    return new Date(Date.now() + retryAfter * 1000);
  }

  const resetSeconds = Number(response.headers?.get("x-ratelimit-reset"));
  if (Number.isFinite(resetSeconds) && resetSeconds > 0) {
    const resetDate = new Date(resetSeconds * 1000);
    if (resetDate.getTime() > Date.now()) return resetDate;
  }

  return null;
}

function makeRateLimitMessage(response) {
  const retryTime = getRetryTime(response);
  if (retryTime) {
    const time = retryTime.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `GitHub searches are temporarily limited. Please try again after ${time}.`;
  }

  return "GitHub searches are temporarily limited. Please try again in a little while.";
}

async function requestGitHub(url) {
  let response;

  try {
    response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
      },
    });
  } catch {
    throw new Error("Could not connect to GitHub. Check your internet connection and try again.");
  }

  if (response.status === 403 || response.status === 429) {
    throw new Error(makeRateLimitMessage(response));
  }

  if (response.status === 404) {
    throw new Error("We couldn't find that username. Check it and try again.");
  }

  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.message || `The profile request failed (error ${response.status}). Please try again.`);
  }

  return data;
}

function formatCount(value) {
  const count = Number(value);
  return Number.isFinite(count) ? count.toLocaleString() : "0";
}

function formatDate(value, options) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return date.toLocaleDateString(undefined, options);
}

function appendUniqueRepositories(current, incoming) {
  const knownIds = new Set(current.map((repo) => String(repo.id)));
  return [
    ...current,
    ...incoming.filter((repo) => !knownIds.has(String(repo.id))),
  ];
}

function GitHubExplorer() {
  const [username, setUsername] = useState("");
  const [searchedUsername, setSearchedUsername] = useState("");
  const [profile, setProfile] = useState(null);
  const [repositories, setRepositories] = useState([]);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [repoError, setRepoError] = useState("");
  const [cacheNotice, setCacheNotice] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  async function loadRepositoryPage(login, pageToLoad, replace = false, profileForCache = profile) {
    setLoadingMore(true);
    setRepoError("");

    try {
      const data = await requestGitHub(
        `${GITHUB_API}/users/${encodeURIComponent(login)}/repos?sort=updated&per_page=${PAGE_SIZE}&page=${pageToLoad}`
      );

      if (!Array.isArray(data)) {
        throw new Error("The repository list could not be loaded. Please try again.");
      }

      const nextRepositories = replace
        ? data
        : appendUniqueRepositories(repositories, data);
      const nextHasMore = data.length === PAGE_SIZE;

      setRepositories(nextRepositories);
      setPage(pageToLoad);
      setHasMore(nextHasMore);
      saveCachedProfile(login, profileForCache, nextRepositories, pageToLoad, nextHasMore);
    } catch (requestError) {
      setRepoError(requestError.message || "The repository list could not be loaded.");
    } finally {
      setLoadingMore(false);
    }
  }

  async function searchProfile() {
    const login = username.trim().replace(/^@/, "");

    if (!login) {
      setError("Enter a GitHub username to search.");
      setProfile(null);
      setRepositories([]);
      setSearchedUsername("");
      setCacheNotice("");
      return;
    }

    setLoadingProfile(true);
    setError("");
    setRepoError("");
    setCacheNotice("");
    setSearchedUsername(login);

    const cached = readCachedProfile(login);
    if (cached) {
      setProfile(cached.profile);
      setRepositories(cached.repositories);
      setPage(cached.page);
      setHasMore(cached.hasMore);
      setCacheNotice("Showing your saved profile while we check for the latest details.");
    } else {
      setProfile(null);
      setRepositories([]);
      setPage(1);
      setHasMore(false);
    }

    try {
      const user = await requestGitHub(
        `${GITHUB_API}/users/${encodeURIComponent(login)}`
      );

      setProfile(user);
      saveCachedProfile(
        login,
        user,
        cached?.repositories || [],
        cached?.page || 1,
        cached?.hasMore || false
      );
      setCacheNotice("");
      await loadRepositoryPage(login, 1, true, user);
    } catch (requestError) {
      if (cached) {
        setCacheNotice(`${requestError.message} Showing your saved profile instead.`);
      } else {
        setError(requestError.message || "We couldn't load that profile. Please try again.");
      }
    } finally {
      setLoadingProfile(false);
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    searchProfile();
  }

  function handleLoadMore() {
    if (!searchedUsername || loadingMore || !hasMore) return;
    loadRepositoryPage(searchedUsername, page + 1);
  }

  function handleRetryRepositories() {
    if (!searchedUsername || loadingMore) return;
    const pageToRetry = repositories.length === 0 ? 1 : page + 1;
    loadRepositoryPage(searchedUsername, pageToRetry, repositories.length === 0);
  }

  const githubProfileUrl = searchedUsername
    ? `https://github.com/${encodeURIComponent(searchedUsername)}`
    : "";

  return (
    <section className="github-explorer" aria-labelledby="github-explorer-title">
      <div className="github-explorer__header">
        <div>
          <p className="github-explorer__eyebrow">GITHUB PROFILES</p>
          <h2 id="github-explorer-title">GitHub Explorer</h2>
          <p className="github-explorer__subtitle">
            Explore public profiles and repositories.
          </p>
        </div>
      </div>

      <form className="github-explorer__search" onSubmit={handleSearch}>
        <label className="github-explorer__search-field">
          <span>GitHub username</span>
          <input
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="e.g. torvalds"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck="false"
            maxLength={39}
            aria-label="GitHub username"
          />
        </label>
        <button type="submit" disabled={loadingProfile}>
          {loadingProfile ? "Searching…" : "Search profile"}
        </button>
      </form>

      {error && (
        <div className="github-explorer__notice github-explorer__notice--error" role="alert">
          <div>
            <strong>We couldn't load that profile</strong>
            <p>{error}</p>
            {githubProfileUrl && (
              <a className="github-explorer__fallback-link" href={githubProfileUrl} target="_blank" rel="noreferrer">
                Open profile on GitHub ↗
              </a>
            )}
          </div>
          <button type="button" onClick={searchProfile} disabled={loadingProfile}>
            Retry search
          </button>
        </div>
      )}

      {cacheNotice && (
        <div className="github-explorer__notice github-explorer__notice--info" role="status">
          <div><p>{cacheNotice}</p></div>
          <a href={githubProfileUrl} target="_blank" rel="noreferrer">Open on GitHub ↗</a>
        </div>
      )}

      {loadingProfile && !profile && (
        <div className="github-explorer__loading" role="status">
          <span className="github-explorer__spinner" />
          <span>Fetching profile and repositories…</span>
        </div>
      )}

      {!profile && !loadingProfile && !error && (
        <div className="github-explorer__empty">
          <div className="github-explorer__empty-icon" aria-hidden="true">⌕</div>
          <strong>Find a developer</strong>
          <p>Search a GitHub username to view profile details and public repositories.</p>
        </div>
      )}

      {profile && (
        <div className="github-explorer__results">
          <article className="github-profile-card">
            <img
              className="github-profile-card__avatar"
              src={profile.avatar_url}
              alt={`${profile.login || searchedUsername}'s GitHub avatar`}
              loading="lazy"
            />
            <div className="github-profile-card__main">
              <div className="github-profile-card__name-row">
                <div>
                  <h3>{profile.name || profile.login}</h3>
                  <p className="github-profile-card__login">@{profile.login}</p>
                </div>
                <a href={profile.html_url || githubProfileUrl} target="_blank" rel="noreferrer">
                  View profile <span aria-hidden="true">↗</span>
                </a>
              </div>
              {profile.bio && <p className="github-profile-card__bio">{profile.bio}</p>}
              <div className="github-profile-card__meta">
                {profile.company && <span>▦ {profile.company}</span>}
                {profile.location && <span>⌖ {profile.location}</span>}
                {profile.blog && (
                  <a
                    href={profile.blog.startsWith("http") ? profile.blog : `https://${profile.blog}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    ↗ Website
                  </a>
                )}
                <span>
                  Joined {formatDate(profile.created_at, { month: "short", year: "numeric" })}
                </span>
              </div>
              <div className="github-profile-card__stats">
                <div><strong>{formatCount(profile.public_repos)}</strong><span>Public repos</span></div>
                <div><strong>{formatCount(profile.followers)}</strong><span>Followers</span></div>
                <div><strong>{formatCount(profile.following)}</strong><span>Following</span></div>
              </div>
            </div>
          </article>

          <div className="github-repositories__header">
            <div>
              <h3>Public repositories</h3>
              <p>Recently updated projects by @{profile.login}</p>
            </div>
            <span>{repositories.length} loaded</span>
          </div>

          {repoError && (
            <div className="github-explorer__notice github-explorer__notice--error" role="alert">
              <div><strong>Repositories unavailable</strong><p>{repoError}</p></div>
              <button type="button" onClick={handleRetryRepositories} disabled={loadingMore}>Retry</button>
            </div>
          )}

          {repositories.length === 0 && !loadingMore && !repoError && (
            <div className="github-repositories__empty">This profile has no public repositories to display.</div>
          )}

          {repositories.length > 0 && (
            <div className="github-repositories__grid">
              {repositories.map((repo) => (
                <article className="github-repo-card" key={repo.id}>
                  <div className="github-repo-card__title-row">
                    <a href={repo.html_url} target="_blank" rel="noreferrer">
                      {repo.name} <span aria-hidden="true">↗</span>
                    </a>
                    {repo.private && <span className="github-repo-card__private">Private</span>}
                  </div>
                  <p className="github-repo-card__description">
                    {repo.description || "No description provided."}
                  </p>
                  <div className="github-repo-card__meta">
                    {repo.language && <span className="github-repo-card__language"><i />{repo.language}</span>}
                    <span title="Stars">☆ {formatCount(repo.stargazers_count)}</span>
                    <span title="Forks">⑂ {formatCount(repo.forks_count)}</span>
                    <span>Updated {formatDate(repo.updated_at)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {loadingMore && (
            <div className="github-explorer__loading github-explorer__loading--compact" role="status">
              <span className="github-explorer__spinner" /> Loading repositories…
            </div>
          )}

          {!loadingMore && hasMore && (
            <div className="github-repositories__more-wrap">
              <button className="github-repositories__more" type="button" onClick={handleLoadMore}>
                Load more repositories <span aria-hidden="true">↓</span>
              </button>
            </div>
          )}

          {!loadingMore && !hasMore && repositories.length > 0 && (
            <p className="github-repositories__end">You've reached the end of the repository list.</p>
          )}
        </div>
      )}
    </section>
  );
}

export default GitHubExplorer;
