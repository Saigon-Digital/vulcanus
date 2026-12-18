import {gql} from "@/__generated__"
// import {gql} from "@apollo/client";
import siteData from "../../../data/site_data.json"
import {LanguageCodeFilterEnum, MenuLocationEnum} from "@/__generated__/graphql"
import {createApolloClient} from "@faustwp/core/dist/cjs/client"
// import { LanguageCodeEnum } from "@/__generated__/graphql";

export const client = createApolloClient()

export const getFooterButtonLink = async () => {
  return await client.query({
    query: gql(`
    query GetFooterButton {
      contactPage:page(id:"contact",idType:URI)
 {
   ENLink:translation(language:EN)
   {
     uri
   }
     DELink:translation(language:DE)
   {
     uri
   }
  }
}
    `),
  })
}

export const GET_MENUS = gql(`
  query MenuItems($location: MenuLocationEnum!) {
    menuItems(where: {location: $location}) {
      nodes {
        uri
        label
        title
        parentId
        id
        target
        childItems {
          nodes {
            title
            uri
            label
          }
        }
      }
    }
  }
`)

export async function getPageType(language: LanguageCodeFilterEnum) {
  return await client.query({
    query: gql(`
    query GetPageType($language:LanguageCodeFilterEnum!) {
      pages(where: {language: $language}) {
        nodes {
          uri
          pageType {
            nodes {
              name
            }
          }
          title
          slug

        }
      }
    }
    `),
    variables: {
      language,
    },
  })
}

export const GET_FORM = gql(`
  query GetGravityForm($formId: ID!) {
    gfForm(id: $formId, idType: DATABASE_ID) {
      id
      databaseId
      cssClass
      submitButton {
        text
      }
      confirmations {
        message
      }
      formId: databaseId
      formFields {
        nodes {
          databaseId
          type
          layoutGridColumnSpan
          layoutSpacerGridColumnSpan
          displayOnly
          visibility
          ...EmailField
          ...ConsentField
          ...TextField
          ...TextAreaField
          ...PhoneField
          ...NameField
        }
      }


    }

  }
  fragment EmailField on EmailField {
    isRequired
    label
    adminLabel
    placeholder
    adminLabel
    hasAutocomplete
  }
  fragment NameField on NameField {
    isRequired
    label
    adminLabel

    adminLabel
    hasAutocomplete
  }
  fragment ConsentField on ConsentField {
    isRequired
    adminLabel
    checkboxLabel

    errorMessage
  }
  fragment PhoneField on PhoneField {
    isRequired
    adminLabel

    label
    placeholder
    hasAutocomplete
    autocompleteAttribute
  }
  fragment TextAreaField on TextAreaField {
    isRequired
    label
    adminLabel

    placeholder
    maxLength
  }
  fragment TextField on TextField {
    isRequired
    label
    adminLabel

    placeholder
    autocompleteAttribute
    hasAutocomplete
    errorMessage
    maxLength
  }

`)

export const SUBMIT_FORM = gql(`
  mutation submitForm($databaseId: ID!, $fieldValues: [FormFieldValuesInput]!) {
    submitGfForm(input: {id: $databaseId, fieldValues: $fieldValues}) {
      errors {
        id
        message
      }
      entry{
        dateCreated
      }
    }
  }
`)

// export const FOOTER_SETTING = gql(`
//     query GetFooterSetting {
//  siteSettings {
//   footerSetting {

//   ...footerSetting
//   }
// }
// }
//   `);

export async function getPostThumb(lang: LanguageCodeFilterEnum) {
  return await client.query({
    query: gql(`
    query GetPostsThumb($lang:LanguageCodeFilterEnum!, $first: Int = 1000) {
      posts(where:{language:$lang}, first: $first) {
        nodes {
          language {
            code
          }
          featuredImage {
            node {
              sourceUrl
            }
          }
          title
          isSticky
          date
          slug
          blogDescription {
            blogDescription
          }
        }
        pageInfo {
          endCursor
          startCursor
          hasNextPage
        }
      }
    }
    `),
    variables: {
      lang: lang,
    },
    fetchPolicy: "no-cache",
  })
}

export async function getPostThumbPaginated(lang: LanguageCodeFilterEnum, size: number, offset: number) {
  return await client.query<{
    posts: {
      nodes: Array<{
        language?: { code?: string } | null
        featuredImage?: { node?: { sourceUrl?: string } | null } | null
        title?: string | null
        isSticky?: boolean | null
        date?: string | null
        slug?: string | null
        blogDescription?: { blogDescription?: string | null } | null
      }>
      pageInfo: {
        offsetPagination?: { hasMore?: boolean | null; hasPrevious?: boolean | null; total?: number | null } | null
      }
    }
  }>({
    // @ts-ignore - types will be generated after codegen
    query: gql(`
    query GetPostsThumbPaginated($lang: LanguageCodeFilterEnum!, $size: Int!, $offset: Int!) {
      posts(where: { language: $lang, offsetPagination: { size: $size, offset: $offset } }) {
        nodes {
          language { code }
          featuredImage { node { sourceUrl } }
          title
          isSticky
          date
          slug
          blogDescription { blogDescription }
        }
        pageInfo {
          offsetPagination {
            hasMore
            hasPrevious
            total
          }
        }
      }
    }
    `),
    variables: { lang, size, offset },
    fetchPolicy: "no-cache",
  })
}

export async function getAllPost() {
  return await client.query({
    //@ts-ignore
    query: gql`
      query GetPosts {
        posts {
          nodes {
            databaseId
            dateGmt
            slug
            link
            language {
              code
            }
            author {
              node {
                avatar {
                  url
                }
                name
                registeredDate
              }
            }
            featuredImage {
              node {
                sourceUrl
              }
            }
            content
            title
            pagesSetting {
              title
              description
              canonicalUrl
              socialGraphImage {
                node {
                  sourceUrl
                }
              }
            }
            uri
            DELang: translation(language: DE) {
              uri
              link
            }
            ENLang: translation(language: EN) {
              uri
              link
            }
          }
        }
        siteSettings {
          siteSetting {
            siteTitle
            siteUrl
            description
            openGraphImage {
              node {
                sourceUrl
              }
            }
          }
        }
      }
    `,
  })
}

export async function getPost(slug: string) {
  return await client.query({
    //@ts-ignore
    query: gql(`
      query GetPost($databaseId: ID!) {
  post(id: $databaseId, idType: SLUG) {
    databaseId
    dateGmt
    slug
    link
    language {
      code
    }
    author {
      node {
        avatar {
          url
        }
        name
        registeredDate
      }
    }
    featuredImage {
      node {
        sourceUrl
      }
    }
    content
    title
    seo {
      ...YoastSeo
    }
    pagesSetting {
      title
      description
      canonicalUrl
      socialGraphImage {
        node {
          sourceUrl
        }
      }
    }
    uri
    DELang: translation(language: DE) {
      uri
      link
      slug
    }
    ENLang: translation(language: EN) {
      uri
      link
      slug
    }
  }
  siteSettings {
    siteSetting {
      siteTitle
      siteUrl
      description
      openGraphImage {
        node {
          sourceUrl
        }
      }
    }
  }
}
    `),
    variables: {
      databaseId: slug,
    },
    // the server client outlives requests: a cached "no post" would 404 until restart
    fetchPolicy: "no-cache",
  })
}
